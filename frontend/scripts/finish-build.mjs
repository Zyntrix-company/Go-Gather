import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { listPages, SITE } from './pages.mjs';

/** Last commit date (YYYY-MM-DD) of a file, or null if git can't tell. */
function lastCommitDate(file) {
  const git = (...args) =>
    execFileSync('git', args, { cwd: path.dirname(file), encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  try {
    // A shallow clone reports its only commit for every file.
    if (git('rev-parse', '--is-shallow-repository') === 'true') return null;
    return git('log', '-1', '--format=%cs', '--', path.basename(file)) || null;
  } catch {
    return null;
  }
}

/**
 * React Router starts the page with a bare import() of its entry file. If that file is gone (a page
 * kept open across a deploy), Safari reports nothing the reload script in root.tsx could catch.
 */
function catchFailedEntry(clientDir) {
  for (const name of fs.readdirSync(clientDir, { recursive: true })) {
    if (!name.endsWith('.html')) continue;
    const file = path.join(clientDir, name);
    const html = fs.readFileSync(file, 'utf8');
    const patched = html.replace(
      /(import\("\/assets\/entry\.client-[^"]+"\));/,
      '$1.catch(() => window.dispatchEvent(new Event("vite:preloadError")));',
    );
    if (patched === html) throw new Error(`${name}: the entry import was not found. Did React Router change it?`);
    fs.writeFileSync(file, patched);
  }
}

/** Whether a page is served by a route, e.g. /authors/ankan-nandi by authors/:slug. */
const matches = (route, urlPath) =>
  route.parentId === 'root' &&
  route.path !== '*' &&
  new RegExp(`^/${(route.path ?? '').replace(/:[^/]+/g, '[^/]+')}$`).test(urlPath);

const LLMS_SECTIONS = [
  ['Features', '/features/'],
  ['Planning a trip', '/plan/'],
  ['Comparisons', '/compare/'],
  ['Guides', '/blogs'],
  ['GatherrGo', '/'],
];

/** llms.txt (llmstxt.org): what the site is and its key pages, for AI assistants. */
function llmsTxt(pages) {
  const summary = pages[0].jsonLd.find((item) => item['@type'] === 'Organization').description;
  const groups = LLMS_SECTIONS.map(([name]) => [name, []]);
  for (const page of pages) {
    const i = LLMS_SECTIONS.findIndex(([, prefix]) => page.urlPath.startsWith(prefix));
    groups[i][1].push(`- [${page.title.replace(/ – GatherrGo$/, '')}](${SITE}${page.urlPath}): ${page.description}`);
  }
  const lists = groups.filter(([, links]) => links.length).map(([name, links]) => `## ${name}\n\n${links.join('\n')}\n`);
  return `# GatherrGo\n\n> ${summary}\n\n${lists.join('\n')}`;
}

/** Runs after pre-rendering (buildEnd in react-router.config.ts): finishes the HTML, writes sitemap.xml and llms.txt. */
export function finishBuild({ clientDir, appDir, routes }) {
  fs.renameSync(path.join(clientDir, '404/index.html'), path.join(clientDir, '404.html'));
  fs.rmdirSync(path.join(clientDir, '404'));
  // Placeholder of a build without posts (ALLOW_NO_BLOGS in react-router.config.ts).
  fs.rmSync(path.join(clientDir, 'blogs/none'), { recursive: true, force: true });
  fs.rmSync(path.join(clientDir, 'blogs/none.data'), { force: true });
  catchFailedEntry(clientDir);

  const pages = listPages(clientDir).filter((page) => !page.noIndex);

  const lastModified = ({ urlPath, jsonLd }) => {
    const post = jsonLd.find((item) => item['@type'] === 'BlogPosting');
    if (post) return (post.dateModified ?? post.datePublished).slice(0, 10);
    const route = routes.find((r) => matches(r, urlPath));
    return route ? lastCommitDate(path.join(appDir, route.file)) : null;
  };

  const urls = pages.map((page) => {
    const date = lastModified(page);
    if (!date) console.warn(`sitemap.xml: no last-modified date for ${page.urlPath}`);
    const lastmod = date ? `\n    <lastmod>${date}</lastmod>` : '';
    return `  <url>\n    <loc>${SITE}${page.urlPath}</loc>${lastmod}\n  </url>\n`;
  });

  fs.writeFileSync(
    path.join(clientDir, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('')}</urlset>\n`,
  );
  fs.writeFileSync(path.join(clientDir, 'llms.txt'), llmsTxt(pages));
  console.log(`sitemap.xml and llms.txt: ${urls.length} URLs`);
}
