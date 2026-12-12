import { common } from '../src/common.ts';
import { bindCase } from '../src/enhance.ts';
/** Fixed build data; no user HTML, remote state or request handler. */
interface RecordPage {
  body: string;
  title: string;
  lang: string;
  isCase: boolean;
}
const { routes, images } = JSON.parse(document.getElementById('payload')!.textContent!) as {
  routes: Record<string, RecordPage>;
  images: Record<string, string>;
};
const root = document.getElementById('site')!;
let last = '';
function visit() {
  const match = location.hash.match(/^#([a-z0-9-]+)(?:~([a-z0-9-]+))?$/);
  const key = match?.[1] && Object.hasOwn(routes, match[1]) ? match[1] : 'ru-home';
  const section = match?.[2] ?? 'top';
  const p = routes[key]!;
  const moved = last !== key;
  if (moved) {
    document.documentElement.lang = p.lang;
    document.title = p.title;
    root.innerHTML = p.body;
    for (const node of root.querySelectorAll<HTMLImageElement | HTMLAnchorElement>('[data-file]')) {
      const name = node.dataset.file!;
      if (node instanceof HTMLImageElement) node.src = images[name]!;
      else node.href = images[name]!;
    }
    common();
    if (p.isCase) bindCase();
    last = key;
  }
  const toggle = root.querySelector<HTMLAnchorElement>('[data-lang]')!;
  const id = toggle.getAttribute('href')!.split('~')[0]!;
  toggle.setAttribute('href', id + (section === 'top' ? '' : '~' + section));
  const dest = document.getElementById(section) ?? document.getElementById('top')!;
  if (root.contains(dest)) {
    dest.setAttribute('tabindex', '-1');
    if (section !== 'top' || location.hash) dest.focus({ preventScroll: true });
    if (section === 'top') window.scrollTo({ top: 0, behavior: 'instant' });
    else dest.scrollIntoView({ behavior: moved ? 'instant' : 'auto' });
  }
}
window.addEventListener('hashchange', visit);
document.addEventListener('click', (ev) => {
  const a = ev.target instanceof Element ? ev.target.closest('a') : null;
  if (a?.getAttribute('href') === location.hash && location.hash) {
    ev.preventDefault();
    visit();
  }
});
visit();
