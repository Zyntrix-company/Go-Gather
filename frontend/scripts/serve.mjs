/**
 * Serves the built site the way production does: runs the real CloudFront function
 * (aws/viewer-request.js), then looks the file up like S3, with 404.html (status 404) for a miss.
 *
 *   node scripts/serve.mjs [port] [build dir] [viewer-request file]
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import vm from 'node:vm';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.data': 'text/x-script; charset=utf-8',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '': 'application/json', // .well-known/apple-app-site-association
};

export function startServer({
  port = 0,
  dir = path.join(ROOT, 'build/client'),
  functionFile = path.join(ROOT, 'aws/viewer-request.js'),
} = {}) {
  const context = vm.createContext({});
  vm.runInContext(fs.readFileSync(functionFile, 'utf8'), context);

  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const querystring = {};
    for (const [key, value] of url.searchParams) querystring[key] = { value };
    const result = context.handler({
      request: {
        method: req.method,
        uri: url.pathname,
        querystring,
        headers: { host: { value: req.headers.host ?? '' } },
      },
    });

    if (result.statusCode) {
      const headers = Object.entries(result.headers).map(([name, { value }]) => [name, value]);
      res.writeHead(result.statusCode, Object.fromEntries(headers));
      return res.end();
    }

    let status = 200;
    let file = path.join(dir, decodeURIComponent(result.uri));
    const inside = file.startsWith(path.resolve(dir) + path.sep);
    if (!inside || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      status = 404;
      file = path.join(dir, '404.html');
    }

    const type = TYPES[path.extname(file)] ?? 'application/octet-stream';
    const headers = {
      'content-type': type,
      'cache-control': result.uri.startsWith('/assets/') && status === 200
        ? 'public, max-age=31536000, immutable'
        : 'no-cache',
    };
    let body = fs.readFileSync(file);
    if (/text|json|xml|javascript/.test(type) && /gzip/.test(req.headers['accept-encoding'] ?? '')) {
      headers['content-encoding'] = 'gzip';
      body = zlib.gzipSync(body);
    }
    res.writeHead(status, headers);
    res.end(req.method === 'HEAD' ? undefined : body);
  });

  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(port, () => resolve({ server, origin: `http://localhost:${server.address().port}` }));
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [port = '4173', dir, functionFile] = process.argv.slice(2);
  const { origin } = await startServer({
    port: Number(port),
    ...(dir && { dir: path.resolve(dir) }),
    ...(functionFile && { functionFile: path.resolve(functionFile) }),
  });
  console.log(`Serving on ${origin}`);
}
