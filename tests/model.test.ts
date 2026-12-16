import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decide, delivery } from '../src/flow.ts';
import { publicLink, caseSchema, localized } from '../src/model.ts';
import { projects } from '../src/cases.ts';
import { profile } from '../src/profile.ts';
import { html, route, pages, relative, rootUrl } from '../src/paths.ts';
import { metadata, meta } from '../src/pages.ts';
test('Approval creates one entry', () =>
  assert.deepEqual(decide(null, 'approve'), { status: 'first', final: 'approve', entries: 1 }));
test('Repeated approval is idempotent', () =>
  assert.deepEqual(decide('approve', 'approve'), { status: 'repeat', final: 'approve', entries: 1 }));
test('A rejection creates no entry', () => assert.equal(decide(null, 'reject').entries, 0));
test('A conflicting approval cannot override rejection', () =>
  assert.deepEqual(decide('reject', 'approve'), { status: 'conflict', final: 'reject', entries: 0 }));
test('A conflicting rejection cannot override approval', () =>
  assert.deepEqual(decide('approve', 'reject'), { status: 'conflict', final: 'approve', entries: 1 }));
test('Delivery after read cannot rewind receipt', () =>
  assert.equal(delivery('read', 'delivered'), 'read'));
test('Ordinary receipt progression', () =>
  assert.equal(delivery(delivery('accepted', 'delivered'), 'read'), 'read'));
test('Duplicate delivery keeps status', () =>
  assert.equal(delivery('delivered', 'delivered'), 'delivered'));
test('Missing language, extra locale or empty copy blocks build', () => {
  for (const x of [{ ru: 'Привет' }, { ru: 'Привет', en: ' ' }, { ru: 'да', en: 'yes', lv: 'jā' }])
    assert(!localized.safeParse(x).success);
});
test('Unsafe and unapproved URL rejected', () => {
  for (const x of [
    'http://github.com/Hakkee94',
    'javascript:void(0)',
    'https://example.test/',
    'https://github.com/elsewhere',
    'https://example.test@github.com/Hakkee94',
    'https://github.com/Hakkee94?key=text',
  ])
    assert(!publicLink.safeParse(x).success);
});
test('No duplicated case routes', () =>
  assert(!caseSchema.safeParse([...projects, ...projects]).success));
test('Unexpected metadata cannot be silently copied', () =>
  assert(!caseSchema.safeParse([{ ...projects[0], unexpected: 'bad' }]).success));
test('All chosen skills are linked to evidence', () =>
  assert(profile.skills.every((a) => projects.some((x) => x.id === a.id))));
test('All localized routes and titles are unique', () => {
  assert.equal(new Set(pages.map(route)).size, pages.length);
  assert.equal(new Set(pages.map((x) => meta(x).title)).size, pages.length);
});
test('Nested deployment links resolve to the proper subdirectory', () => {
  const base = rootUrl('https://static.test/team/site/');
  for (const p of pages) {
    assert.equal(new URL(relative(p), new URL(route(p), base)).href, base.href);
  }
});
test('Refuse unsafe publication origins', () => {
  for (const x of [
    'http://static.test/',
    'https://u:p@static.test/',
    'https://static.test/no-slash',
    'https://static.test/?x=1',
    'https://example.com/',
  ])
    assert.throws(() => rootUrl(x));
});
test('Escaping preserves text without treating it as markup', () =>
  assert.equal(html('<a href="x">&'), '&lt;a href=&quot;x&quot;&gt;&amp;'));
test('Local preview is not indexable', () => {
  for (const p of pages) assert.match(metadata(p, rootUrl(undefined)), /noindex,nofollow/);
});
test('Canonical and social URLs use approved origin and subdirectory', () => {
  const base = rootUrl('https://static.test/portfolio/');
  for (const p of pages) {
    const m = metadata(p, base);
    assert(m.includes('content="index,follow"'));
    assert(m.includes('href="' + base.href + route(p) + '"'));
    assert(m.includes('content="' + base.href + 'social/' + p.lang + '-'));
  }
});

test('Allow only reviewed sibling demos on the shared GitHub Pages origin', () => {
  const base = rootUrl('https://hakkee94.github.io/david-portfolio-next/');
  for (const project of projects) {
    const demo = new URL('/' + project.id + '/', base).href;
    assert.equal(project.links[0]?.url, demo);
    assert(publicLink.safeParse(demo).success);
  }
  for (const path of [
    '/unknown/',
    '/rag-chat/other',
    '/life-os/?unexpected=true',
    '/case-zero/',
    '/ai-flashcards/',
  ])
    assert(!publicLink.safeParse(new URL(path, base).href).success);
});
