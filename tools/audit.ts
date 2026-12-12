import { readFile, readdir, stat } from 'node:fs/promises';
import { posix } from 'node:path';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { route, pages, rootUrl } from '../src/paths.ts';
import { social, meta } from '../src/pages.ts';
import { publicLink } from '../src/model.ts';
import { profile } from '../src/profile.ts';
const base = rootUrl(process.env.SITE_URL);
const files = (await readdir('dist', { recursive: true })).map((x) => x.replaceAll('\\', '/'));
const assets = new Set<string>();
const external = new Set<string>();
let size = 0;
let count = 0;
let anchors = 0;
for (const f of files) {
  const x = await stat('dist/' + f);
  if (!x.isFile()) continue;
  assert(
    /^(?:[a-z0-9-]+\/)*[a-z0-9-]+\.(?:html|css|js|webp|svg|txt|xml|png|woff2)$|^\.nojekyll$/.test(f),
    f,
  );
  assert(!/private|\.env|\.map$|\.pdf$|\.key$|\.zip$|\.log|draft|career|interview|cv-/i.test(f), f);
  assets.add(f);
  size += x.size;
  if (!/\.(?:html|css|js|txt|xml|svg)$/.test(f)) continue;
  const contents = await readFile('dist/' + f, 'utf8');
  assert(
    !/-----BEGIN [^\n]*PRIVATE KEY|github_pat_[a-z0-9_]+|gh[pousr]_[a-zA-Z0-9]+|sk-[A-Za-z0-9_-]{20,}|[A-Fa-f0-9]{64}|\/workspace\/|[A-Z]:\\\\|\.env\.local|\b(?:apiKey|password)\s*[:=]\s*['"][^'"]{8}/i.test(
      contents,
    ),
    'Review potentially private content in ' + f,
  );
  if (f.endsWith('.html')) assert(!contents.includes('undefined'), 'Undefined value in ' + f);
}
const map = await readFile('dist/sitemap.xml', 'utf8');
const robots = await readFile('dist/robots.txt', 'utf8');
assert.equal((map.match(/<loc>/g) ?? []).length, pages.length);
assert(robots.includes(base.protocol === 'https:' ? 'Allow: /' : 'Disallow: /'));
for (const p of pages) {
  const file = route(p) + 'index.html';
  const body = await readFile('dist/' + file, 'utf8');
  const ids = Array.from(body.matchAll(/\bid="([^"]+)"/g), (m) => m[1]);
  assert.equal(ids.length, new Set(ids).size, 'Duplicate id in ' + file);
  const ld = body.match(/<script type="application\/ld\+json">(.+?)<\/script>/)?.[1];
  assert(ld && JSON.parse(ld).inLanguage === p.lang);
  assert.equal((body.match(/<h1>/g) ?? []).length, 1);
  assert(body.includes('<html lang="' + p.lang + '">'));
  assert(body.includes(meta(p).title));
  const main = new URL(route(p), base);
  assert(body.includes('rel="canonical" href="' + main.href + '"'));
  assert(map.includes('<loc>' + main.href + '</loc>'));
  assert(body.includes(new URL(social(p), base).href));
  const og = await sharp('dist/' + social(p)).metadata();
  assert(og.width === 1200 && og.height === 630);
  assert(
    body.includes(
      'content="' + (base.protocol === 'https:' ? 'index,follow' : 'noindex,nofollow') + '"',
    ),
  );
  if (base.protocol === 'https:') assert(!body.includes('127.0.0.1'));
  for (const match of body.matchAll(/\b(href|src)="([^"]+)"/g)) {
    const [kind, link] = [match[1], match[2]!];
    count++;
    if (link.startsWith('mailto:')) {
      assert.equal(link, 'mailto:' + profile.mail);
      continue;
    }
    const u = new URL(link, main);
    // Sibling GitHub Pages projects share our origin, not our deployment directory.
    if (u.origin !== base.origin || !u.pathname.startsWith(base.pathname)) {
      assert(
        kind === 'href' && link === u.href && publicLink.safeParse(u.href).success,
        'Unexpected destination: ' + u.href,
      );
      external.add(u.href);
      continue;
    }
    const target =
      u.pathname.slice(base.pathname.length) + (u.pathname.endsWith('/') ? 'index.html' : '');
    assert(assets.has(target), 'Missing target: ' + link + ' from ' + file);
    if (u.hash) {
      assert(
        (await readFile('dist/' + target, 'utf8')).includes('id="' + u.hash.slice(1) + '"'),
        'Missing anchor: ' + link + ' from ' + file,
      );
      anchors++;
    }
  }
}
const css = await readFile('dist/assets/style.css', 'utf8');
for (const m of css.matchAll(/url\(([^)]+)\)/g))
  assert(assets.has(posix.join('assets', m[1]!.replaceAll('"', ''))));
console.log(
  JSON.stringify(
    {
      pages: pages.length,
      files: assets.size,
      bytes: size,
      linksAndResources: count,
      anchors,
      external: [...external],
      base: base.href,
    },
    null,
    2,
  ),
);
