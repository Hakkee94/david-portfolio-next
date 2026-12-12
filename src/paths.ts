import { langs, type Lang } from './model.ts';
import { projects } from './cases.ts';
export interface Page {
  lang: Lang;
  id: string;
}
export const pages = langs.flatMap((lang) =>
  ['', ...projects.map((p) => p.id)].map((id) => ({ lang, id })),
);
export const route = (p: Page) => (p.lang === 'en' ? 'en/' : '') + (p.id ? 'cases/' + p.id + '/' : '');
export const relative = (p: Page) => '../'.repeat(route(p).split('/').length - 1) || './';
export function rootUrl(value: string | undefined) {
  if (!value) return new URL('http://127.0.0.1:4820/');
  const u = new URL(value);
  if (
    u.protocol !== 'https:' ||
    u.port ||
    u.username ||
    u.password ||
    u.search ||
    u.hash ||
    !/^\/(?:[A-Za-z0-9_-]+\/)*$/.test(u.pathname) ||
    /localhost|\.invalid$|\.example$|^example\./i.test(u.hostname)
  )
    throw Error('Use an approved HTTPS SITE_URL including a trailing /');
  return u;
}
export function html(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
