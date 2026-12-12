import { mkdir, readFile, writeFile, copyFile, mkdtemp, rename } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { build, transform } from 'esbuild';
import { pages, route, rootUrl } from '../src/paths.ts';
import { projects } from '../src/cases.ts';
import { render, social } from '../src/pages.ts';
import { mark } from '../src/art.ts';
const base = rootUrl(process.env.SITE_URL);
await mkdir('artifacts', { recursive: true });
const destination = await mkdtemp('artifacts/build-');
const out = (x: string) => join(destination, x);
await Promise.all(['assets', 'social'].map((p) => mkdir(out(p))));
await build({
  entryPoints: ['src/home.ts', 'src/case.ts'],
  bundle: true,
  outdir: out('assets'),
  minify: true,
  target: 'es2020',
  legalComments: 'none',
});
const css = await Promise.all(
  ['style', 'responsive'].map((f) => readFile('src/' + f + '.css', 'utf8')),
);
await writeFile(
  out('assets/style.css'),
  (await transform(css.join('\n'), { loader: 'css', minify: true, target: 'es2020' })).code,
);
await writeFile(out('assets/mark.svg'), mark);
await copyFile('src/read.css', out('assets/read.css'));
const onest = 'node_modules/@fontsource-variable/onest/';
const plex = 'node_modules/@fontsource/ibm-plex-mono/';
for (const script of ['latin', 'cyrillic']) {
  await copyFile(
    onest + 'files/onest-' + script + '-wght-normal.woff2',
    out('assets/onest-' + script + '.woff2'),
  );
  await copyFile(
    plex + 'files/ibm-plex-mono-' + script + '-500-normal.woff2',
    out('assets/plex-' + script + '.woff2'),
  );
}
await copyFile(onest + 'LICENSE', out('assets/onest-license.txt'));
await copyFile(plex + 'LICENSE', out('assets/plex-license.txt'));
const dimensions: Record<string, { width: number; height: number }> = {};
for (const project of projects) {
  const source = 'static/media/' + project.id;
  for (const type of ['desktop', 'phone']) {
    const name = project.id + '-' + type + '.webp';
    const meta = await sharp('static/media/' + name).metadata();
    if (
      meta.format !== 'webp' ||
      meta.exif ||
      meta.xmp ||
      !meta.width ||
      !meta.height ||
      meta.width < 360
    )
      throw Error('Check image or metadata: ' + name);
    dimensions[name] = { width: meta.width, height: meta.height };
    await copyFile('static/media/' + name, out('assets/' + name));
  }
  await sharp(source + '-desktop.webp')
    .resize({ width: 720 })
    .webp({ quality: 84 })
    .toFile(out('assets/' + project.id + '-small.webp'));
}
const map = [];
for (const page of pages) {
  await mkdir(out(route(page)), { recursive: true });
  await writeFile(out(route(page) + 'index.html'), render(page, base, dimensions));
  map.push('<url><loc>' + new URL(route(page), base).href + '</loc></url>');
  if (existsSync('static/' + social(page))) await copyFile('static/' + social(page), out(social(page)));
  else if (!process.argv.includes('--art'))
    throw Error('Run npm run art to generate missing social previews.');
}
await writeFile(
  out('sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    map.join('\n') +
    '\n</urlset>\n',
);
await writeFile(
  out('robots.txt'),
  'User-agent: *\n' +
    (base.protocol === 'https:'
      ? 'Allow: /\nSitemap: ' + new URL('sitemap.xml', base).href
      : 'Disallow: /') +
    '\n',
);
await writeFile(out('.nojekyll'), '');
if (existsSync('dist')) await rename('dist', out('../old-' + Date.now()));
await rename(destination, 'dist');
console.log(
  pages.length +
    ' pages · ' +
    base.href +
    ' · ' +
    (base.protocol === 'https:' ? 'release metadata, not deployed' : 'local preview, noindex'),
);
