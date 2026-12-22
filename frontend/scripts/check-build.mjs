/** Checks the pre-rendered files in build/client without running any JavaScript. Used by the deploy. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { listPages, readPage, SITE } from './pages.mjs';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../build/client');
// A local build without the API has no posts and no legal text.
const NO_API = process.env.ALLOW_NO_BLOGS === '1';

const problems = [];
const check = (ok, message) => ok || problems.push(message);
const count = (text, pattern) => [...text.matchAll(pattern)].length;

const pages = listPages(dir);
const indexable = pages.filter((page) => !page.noIndex);

/** Which JSON-LD each kind of page needs, by the start of its path. */
const PAGE_TYPES = {
  '/blogs/': ['BlogPosting', 'BreadcrumbList'],
  '/authors/': ['Person', 'ProfilePage', 'BreadcrumbList'],
  '/features/': ['WebPage', 'BreadcrumbList', 'FAQPage'],
  '/plan/': ['WebPage', 'BreadcrumbList', 'FAQPage'],
  '/compare/': ['WebPage', 'BreadcrumbList', 'FAQPage'],
  '/help': ['WebPage', 'BreadcrumbList', 'FAQPage'],
};
const isContentPage = (urlPath) => /^\/(features|plan|compare)\/|^\/help$/.test(urlPath);
const plain = (html) => html.replace(/<!--.*?-->/gs, '').replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ');

/** Reports a value two pages share. */
const seen = { title: new Map(), description: new Map() };
const checkUnique = (kind, value, urlPath) => {
  check(!seen[kind].has(value), `${urlPath}: same ${kind} as ${seen[kind].get(value)}`);
  seen[kind].set(value, urlPath);
};

for (const { urlPath, html, jsonLd, title, description } of pages) {
  const main = html.match(/<main.*<\/main>/s)?.[0] ?? '';
  const words = main.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  const canonicals = [...html.matchAll(/<link rel="canonical" href="([^"]*)"/g)].map((m) => m[1]);
  const types = jsonLd.map((item) => item['@type']);

  check(count(main, /<h1[ >]/g) === 1, `${urlPath}: needs exactly one <h1>`);
  check(words >= 40 || NO_API, `${urlPath}: only ${words} words of text`);
  check(canonicals.length === 1 && canonicals[0] === SITE + urlPath, `${urlPath}: canonical is ${canonicals}`);
  check(count(html, /<title>/g) === 1, `${urlPath}: needs exactly one <title>`);
  check(types.includes('Organization') && types.includes('WebSite'), `${urlPath}: missing site JSON-LD`);
  check(!/SearchAction|ItemList"/.test(JSON.stringify(jsonLd).replaceAll('BreadcrumbList', '')), `${urlPath}: SearchAction or ItemList`);
  check(!/<main.*opacity:0[;"].*<h1/s.test(html), `${urlPath}: content above the heading is invisible without JS`);
  check(title.length > 0 && title.length <= 60, `${urlPath}: title has ${title.length} characters`);
  check(description.length >= 120 && description.length <= 160, `${urlPath}: description has ${description.length} characters`);
  checkUnique('title', title, urlPath);
  checkUnique('description', description, urlPath);
  for (const [prefix, needed] of Object.entries(PAGE_TYPES)) {
    if (!urlPath.startsWith(prefix)) continue;
    for (const type of needed) check(types.includes(type), `${urlPath}: no ${type} JSON-LD`);
  }
  if (isContentPage(urlPath)) check(words >= 600, `${urlPath}: only ${words} words`);
  // Google wants the questions in FAQPage to be on the page, word for word.
  const text = plain(main);
  for (const { name, acceptedAnswer } of jsonLd.find((item) => item['@type'] === 'FAQPage')?.mainEntity ?? []) {
    check(text.includes(name) && text.includes(acceptedAnswer.text), `${urlPath}: FAQ not on the page: ${name}`);
    const length = acceptedAnswer.text.split(/\s+/).length;
    if (urlPath === '/') check(length >= 40 && length <= 60, `/: FAQ answer has ${length} words: ${name}`);
  }
  if (urlPath.startsWith('/blogs/')) {
    check(html.includes('property="og:type" content="article"'), `${urlPath}: og:type is not article`);
  }
}

const sitemap = [...fs.readFileSync(path.join(dir, 'sitemap.xml'), 'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
const expected = indexable.map((page) => SITE + page.urlPath);
check(
  JSON.stringify([...sitemap].sort()) === JSON.stringify(expected.sort()),
  'sitemap.xml does not match the indexable pages',
);
check(
  pages.some((page) => page.urlPath === '/' && page.jsonLd.some((item) => item['@type'] === 'FAQPage')),
  '/: no FAQPage JSON-LD',
);

const llms = fs.readFileSync(path.join(dir, 'llms.txt'), 'utf8');
for (const { urlPath } of indexable) check(llms.includes(`](${SITE}${urlPath})`), `llms.txt: ${urlPath} is missing`);

// Every internal link and every #anchor leads somewhere.
for (const { urlPath, html } of pages) {
  for (const [, href] of html.matchAll(/<a [^>]*?href="([^"]*)"/g)) {
    const url = new URL(href.replaceAll('&amp;', '&'), SITE + urlPath);
    if (url.origin !== SITE) continue;
    const target = pages.find((page) => page.urlPath === url.pathname);
    if (!target) check(fs.existsSync(path.join(dir, url.pathname)) && url.pathname !== '/', `${urlPath}: dead link to ${href}`);
    else if (url.hash) check(target.html.includes(`id="${url.hash.slice(1)}"`), `${urlPath}: no element for ${href}`);
  }
}

const robotsTxt = fs.readFileSync(path.join(dir, 'robots.txt'), 'utf8');
for (const bot of ['GPTBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended']) {
  check(robotsTxt.includes(`User-agent: ${bot}`), `robots.txt: ${bot} is missing`);
}
check(!robotsTxt.includes('Disallow'), 'robots.txt: has a Disallow line');
check(indexable.some((page) => page.urlPath.startsWith('/blogs/')) || NO_API, 'no blog posts');
for (const file of ['404.html', '__spa-fallback.html']) {
  check(readPage(path.join(dir, file)).noIndex, `${file}: must be noindex`);
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`OK: ${pages.length} pages, ${indexable.length} indexable, ${sitemap.length} sitemap URLs`);
