import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { resolve, extname, sep } from 'node:path';
import { realpath, readFile } from 'node:fs/promises';
const root = await realpath(fileURLToPath(new URL('../dist/', import.meta.url)));
const port = Number(process.env.PORT || 4820);
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw Error('Invalid loopback port');
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.webp': 'image/webp',
};
const server = createServer(async (req, res) => {
  const fail = (code = 404) => {
    res.writeHead(code, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(code === 404 ? '404 · Page not found' : 'Request rejected');
  };
  try {
    if (!['GET', 'HEAD'].includes(req.method)) return fail(405);
    if (!['127.0.0.1:' + port, 'localhost:' + port].includes(req.headers.host)) return fail(400);
    const pathname = req.url.split('?')[0];
    if (!/^\/[A-Za-z0-9_./-]*$/.test(pathname) || pathname.includes('/.') || pathname.includes('//'))
      return fail(400);
    const name = pathname.endsWith('/') ? pathname + 'index.html' : pathname;
    const type = mime[extname(name)];
    if (!type) return fail();
    const path = await realpath(resolve(root, '.' + name));
    if (!path.startsWith(root + sep)) return fail();
    const data = await readFile(path);
    res.writeHead(200, {
      'Content-Type': type,
      'Content-Length': data.length,
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'no-referrer',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
      'Cache-Control': type.startsWith('font')
        ? 'public,max-age=604800'
        : type.startsWith('image')
          ? 'public,max-age=3600'
          : 'no-cache',
    });
    res.end(req.method === 'HEAD' ? undefined : data);
  } catch {
    fail();
  }
});
server.listen(port, '127.0.0.1', () =>
  console.log('David · http://127.0.0.1:' + port + '/ · Ctrl+C to stop'),
);
