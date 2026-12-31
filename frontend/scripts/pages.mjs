import fs from 'node:fs';
import path from 'node:path';

export const SITE = 'https://www.gatherrgo.com';

const decode = (text = '') =>
  text.replace(/&(amp|quot|#x27|lt|gt);/g, (_, name) => ({ amp: '&', quot: '"', '#x27': "'", lt: '<', gt: '>' })[name]);

/** Every pre-rendered page (a folder with an index.html) in the build, with what its HTML says. */
export function listPages(clientDir) {
  return fs
    .readdirSync(clientDir, { recursive: true })
    .map((file) => file.replaceAll('\\', '/'))
    .filter((file) => file === 'index.html' || file.endsWith('/index.html'))
    .sort()
    .map((file) => ({
      urlPath: `/${file.replace(/\/?index\.html$/, '')}`,
      ...readPage(path.join(clientDir, file)),
    }));
}

export function readPage(file) {
  const html = fs.readFileSync(file, 'utf8');
  const jsonLd = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].flatMap(
    ([, json]) => JSON.parse(json)['@graph'],
  );
  const robots = html.match(/<meta name="robots" content="([^"]*)"/)?.[1] ?? '';
  return {
    html,
    jsonLd,
    noIndex: robots.includes('noindex'),
    title: decode(html.match(/<title>(.*?)<\/title>/s)?.[1]),
    description: decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1]),
  };
}
