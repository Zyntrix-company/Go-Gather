/**
 * Checks marketing/16-content-plan.md and the guide drafts against the build, and updates the word
 * counts in the plan. Run after `npm run build`. Not part of the deploy: a file that moves in app/
 * or backend/ breaks a claim row, not the site.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { listPages, SITE } from './pages.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const planFile = path.join(root, 'marketing/16-content-plan.md');
const draftsDir = path.join(root, 'marketing/content/blog');
const pages = listPages(path.join(root, 'frontend/build/client'));
const plan = fs.readFileSync(planFile, 'utf8').replaceAll('\r\n', '\n');

const problems = [];
const check = (ok, message) => ok || problems.push(message);
const countWords = (text) => text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;

// 1. Every page in the plan is built with exactly that title and description.
const cells = (line) => line.split('|').map((cell) => cell.trim());
const planned = plan
  .replace(/<!-- word-counts:start -->[^]*<!-- word-counts:end -->/, '')
  .split('\n').map(cells).filter((row) => /^`\//.test(row[1] ?? '') && !row[1].startsWith('`/blogs/'));
for (const row of planned) {
  const urlPath = row[1].match(/`(.*?)`/)[1];
  const page = pages.find((p) => p.urlPath === urlPath);
  check(page, `${urlPath}: in the plan but not in the build`);
  if (!page) continue;
  check(row.includes(page.title), `${urlPath}: title differs from the plan: ${page.title}`);
  check(row.includes(page.description), `${urlPath}: description differs from the plan: ${page.description}`);
}

// 2. Every claim points to a file that exists.
const claims = [...plan.matchAll(/^\| (\d+) \|.*\| (.*?) \|$/gm)];
check(claims.length > 0, 'no claim rows found');
for (const [, number, proof] of claims) {
  const file = proof.match(/^`(.+)`$/)?.[1];
  check(file && fs.existsSync(path.join(root, file)), `claim ${number}: no such file: ${proof}`);
}

// 3. The guide drafts are complete.
const redirects = fs.readFileSync(path.join(root, 'frontend/aws/viewer-request.js'), 'utf8');
const rows = [];
const drafts = fs.readdirSync(draftsDir).filter((file) => file.endsWith('.md'));
for (const name of drafts) {
  const [, frontMatter, body] = fs.readFileSync(path.join(draftsDir, name), 'utf8').replaceAll('\r\n', '\n').split(/^---\n/m);
  const field = (key) => frontMatter.match(new RegExp(`^${key}: "?(.*?)"?$`, 'm'))?.[1];
  const slug = field('slug');
  const words = countWords(body.replace(/<!--.*?-->/gs, '').replace(/\]\([^)]*\)/g, ']').replace(/^> \*\*TODO.*$/gm, ''));
  for (const key of ['title', 'excerpt', 'category', 'author']) check(field(key), `${name}: no ${key}`);
  check(name === `${slug}.md`, `${name}: slug is ${slug}`);
  check(words >= 1500 && words <= 2500, `${name}: ${words} words`);
  check(field('title').length + ' – GatherrGo'.length <= 60, `${name}: title is too long`);
  check(field('excerpt').length >= 120 && field('excerpt').length <= 160, `${name}: excerpt has ${field('excerpt').length} characters`);
  check(/TODO/.test(body), `${name}: no TODO for a screenshot`);
  check(/^## .*questions/im.test(body), `${name}: no FAQ`);
  const old = [...frontMatter.matchAll(/^ {2}- (.+)$/gm)].map((m) => m[1]);
  check(old.length > 0, `${name}: replaces nothing`);
  for (const oldSlug of old) check(redirects.includes(`'/blogs/${oldSlug}': '/blogs/${slug}'`), `${name}: no redirect for ${oldSlug}`);
  const links = [...body.matchAll(/\]\((https:\/\/www\.gatherrgo\.com)?(\/[^)#]*)\)/g)].map((m) => m[2]);
  check(links.some((link) => link.startsWith('/features/')), `${name}: no link to a feature page`);
  // Guides also link to each other. Those pages exist once all three are published.
  const isDraft = (link) => drafts.includes(`${link.replace('/blogs/', '')}.md`);
  for (const link of links) check(isDraft(link) || pages.some((p) => p.urlPath === link), `${name}: dead link to ${link}`);
  rows.push([`/blogs/${slug}`, words, 'Draft, to be published by a person']);
}
check(rows.length === 3, `${rows.length} guide drafts`);

// 4. Word counts, written into the plan.
const built = planned.map((row) => row[1].match(/`(.*?)`/)[1]).map((urlPath) => {
  const page = pages.find((p) => p.urlPath === urlPath);
  const main = page?.html.match(/<main.*<\/main>/s)?.[0].replace(/<[^>]+>/g, ' ') ?? '';
  return [urlPath, countWords(main), page?.noIndex ? 'Built, noindex' : 'Built, in the sitemap and llms.txt'];
});
const table = ['| Page | Words | Status |', '|---|---|---|', ...[...built, ...rows].map((row) => `| \`${row[0]}\` | ${row[1]} | ${row[2]} |`)].join('\n');
fs.writeFileSync(
  planFile,
  plan.replace(/(<!-- word-counts:start -->\n)[^]*?(<!-- word-counts:end -->)/, (_, start, end) => `${start}${table}\n${end}`),
);

console.log(table);
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`OK: ${planned.length} planned pages, ${claims.length} claims, ${rows.length} guide drafts (${SITE})`);
