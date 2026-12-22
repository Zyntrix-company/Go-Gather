/** Checks the pre-rendered files in build/client without running any JavaScript. Used by the deploy. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { listPages, readPage } from './pages.mjs';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../build/client');
const SITE = 'https://www.gatherrgo.com';
// Their text comes from the legal API in the browser, so the file has the heading only.
const TEXT_LOADED_LATER = ['/privacy', '/terms'];

const problems = [];
const check = (ok, message) => ok || problems.push(message);
const count = (text, pattern) => [...text.matchAll(pattern)].length;

const pages = listPages(dir);
const indexable = pages.filter((page) => !page.noIndex);

for (const { urlPath, html, jsonLd } of pages) {
  const main = html.match(/<main.*<\/main>/s)?.[0] ?? '';
  const words = main.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  const canonicals = [...html.matchAll(/<link rel="canonical" href="([^"]*)"/g)].map((m) => m[1]);
  const types = jsonLd.map((item) => item['@type']);

  check(count(main, /<h1[ >]/g) === 1, `${urlPath}: needs exactly one <h1>`);
  check(words >= 40 || TEXT_LOADED_LATER.includes(urlPath), `${urlPath}: only ${words} words of text`);
  check(canonicals.length === 1 && canonicals[0] === SITE + urlPath, `${urlPath}: canonical is ${canonicals}`);
  check(count(html, /<title>/g) === 1, `${urlPath}: needs exactly one <title>`);
  check(types.includes('Organization') && types.includes('WebSite'), `${urlPath}: missing site JSON-LD`);
  check(!/SearchAction|ItemList"/.test(JSON.stringify(jsonLd).replaceAll('BreadcrumbList', '')), `${urlPath}: SearchAction or ItemList`);
  check(!/<main.*opacity:0[;"].*<h1/s.test(html), `${urlPath}: content above the heading is invisible without JS`);
  if (urlPath.startsWith('/blogs/')) {
    check(types.includes('BlogPosting') && types.includes('BreadcrumbList'), `${urlPath}: missing article JSON-LD`);
    check(html.includes('property="og:type" content="article"'), `${urlPath}: og:type is not article`);
  }
}

const sitemap = [...fs.readFileSync(path.join(dir, 'sitemap.xml'), 'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
const expected = indexable.map((page) => SITE + page.urlPath);
check(
  JSON.stringify([...sitemap].sort()) === JSON.stringify(expected.sort()),
  'sitemap.xml does not match the indexable pages',
);
check(indexable.some((page) => page.urlPath.startsWith('/blogs/')) || process.env.ALLOW_NO_BLOGS === '1', 'no blog posts');
for (const file of ['404.html', '__spa-fallback.html']) {
  check(readPage(path.join(dir, file)).noIndex, `${file}: must be noindex`);
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`OK: ${pages.length} pages, ${indexable.length} indexable, ${sitemap.length} sitemap URLs`);
