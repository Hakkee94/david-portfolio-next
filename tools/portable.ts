import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { build } from 'esbuild';
import { pages, route } from '../src/paths.ts';
import { projects } from '../src/cases.ts';
import { meta } from '../src/pages.ts';
const text = async (f: string) => readFile('dist/' + f, 'utf8');
const asData = async (f: string, mime: string) =>
  'data:' + mime + ';base64,' + (await readFile('dist/assets/' + f)).toString('base64');
const digest = (s: string) => createHash('sha256').update(s).digest('base64');
const images: Record<string, string> = {};
for (const c of projects)
  for (const kind of ['phone', 'desktop']) {
    const file = c.id + '-' + kind + '.webp';
    images[file] = await asData(file, 'image/webp');
  }
let css = await text('assets/style.css');
for (const family of ['onest', 'plex'])
  for (const subset of ['latin', 'cyrillic']) {
    const name = family + '-' + subset + '.woff2';
    css = css.replaceAll('url(' + name + ')', 'url(' + (await asData(name, 'font/woff2')) + ')');
  }
const key = (p: (typeof pages)[number]) => p.lang + '-' + (p.id || 'home');
const routes: Record<string, object> = {};
for (const p of pages) {
  const original = await text(route(p) + 'index.html');
  const base = new URL(route(p), 'https://local.test/');
  const body = original
    .split('<body>')[1]!
    .split('</body>')[0]!
    .replace(/ srcset="[^"]+" sizes="[^"]+"/g, '')
    .replace(/\b(href|src)="([^"]+)"/g, (item: string, kind: string, url: string) => {
      if (/^(https:|mailto:)/.test(url)) return item;
      const dest = new URL(url, base);
      const name = dest.pathname.split('/').pop()!;
      if (Object.hasOwn(images, name)) return 'data-file="' + name + '"';
      const page = pages.find((p) => '/' + route(p) === dest.pathname);
      if (!page || kind !== 'href') throw new Error('Unsupported asset: ' + url);
      return 'href="#' + key(page) + dest.hash.replace('#', '~') + '"';
    });
  if (body.includes('<script') || body.includes('srcset=')) throw Error('Unexpected portable markup');
  routes[key(p)] = { body, title: meta(p).title, lang: p.lang, isCase: !!p.id };
}
const js = (
  await build({
    entryPoints: ['tools/portable-client.ts'],
    bundle: true,
    minify: true,
    write: false,
    format: 'iife',
    target: 'es2021',
  })
).outputFiles[0]!.text;
const payload = JSON.stringify({ routes, images }).replaceAll('<', '\\u003c');
const licenses = (
  await Promise.all(['onest', 'plex'].map((f) => text('assets/' + f + '-license.txt')))
).join('\n');
if (licenses.toLowerCase().includes('</script')) throw Error('Check font licenses.');
const page = `<!doctype html><html lang="ru" data-portable><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${digest(js)}'; style-src 'sha256-${digest(css)}'; img-src data:; font-src data:; object-src 'none'; connect-src 'none'; base-uri 'none'; form-action 'none'">
<title>Давид Агасян · AI-интеграции</title><style>${css}</style></head>
<body><div id="site"><p>Для локального просмотра откройте файл в браузере с JavaScript. / Open the file in a browser with JavaScript enabled.</p></div>
<script id="payload" type="application/json">${payload}</script><script>${js}</script><script type="text/plain" id="font-licenses">${licenses}</script></body></html>`;
await mkdir('portable', { recursive: true });
await writeFile('portable/David.html', page);
console.log('Portable bytes:', Buffer.byteLength(page));
