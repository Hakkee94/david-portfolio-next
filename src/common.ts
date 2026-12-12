export function common() {
  const lang = document.documentElement.lang;
  const ru = lang === 'ru';
  const toggle = document.querySelector<HTMLAnchorElement>('[data-lang]');
  if (toggle && !document.documentElement.hasAttribute('data-portable')) {
    const to = toggle.getAttribute('href')!;
    const sync = () =>
      toggle.setAttribute('href', to + (location.hash.match(/^#[a-z0-9-]+$/) ? location.hash : ''));
    sync();
    window.addEventListener('hashchange', sync);
  }
  const copy = document.querySelector<HTMLButtonElement>('[data-copy]');
  const link = document.querySelector<HTMLAnchorElement>('a[href^="mailto:"]');
  if (!copy || !link || !navigator.clipboard?.writeText) return;
  copy.hidden = false;
  let tid = 0;
  const label = copy.textContent;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(link.href.slice(7));
      copy.textContent = ru ? 'Скопировано' : 'Copied';
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(link);
      selection?.removeAllRanges();
      selection?.addRange(range);
      copy.textContent = ru ? 'Скопируйте выделенный адрес' : 'Copy the selected address';
    }
    window.clearTimeout(tid);
    tid = window.setTimeout(() => {
      copy.textContent = label;
    }, 3000);
  });
}
