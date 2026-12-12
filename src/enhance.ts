import { type Delivery, type Decision, decide, delivery } from './flow.ts';
export function bindCase() {
  const ru = document.documentElement.lang === 'ru';
  const t = (a: string, b: string) => (ru ? a : b);
  for (const group of document.querySelectorAll<HTMLElement>('[data-switch]')) {
    const actions = Array.from(group.querySelectorAll<HTMLButtonElement>('[data-choice]'));
    function choose(action: HTMLButtonElement) {
      for (const button of actions) {
        const current = button === action;
        button.setAttribute('aria-pressed', String(current));
        const target = document.getElementById(button.getAttribute('aria-controls')!);
        if (target) target.hidden = !current;
      }
    }
    actions.forEach((action, i) => {
      action.addEventListener('click', () => choose(action));
      action.addEventListener('keydown', (e) => {
        const offset = ['ArrowLeft', 'ArrowUp'].includes(e.key)
          ? -1
          : ['ArrowRight', 'ArrowDown'].includes(e.key)
            ? 1
            : 0;
        if (!offset) return;
        e.preventDefault();
        const next = actions[(i + offset + actions.length) % actions.length]!;
        choose(next);
        next.focus();
      });
    });
    if (actions[0]) choose(actions[0]);
  }
  for (const scene of document.querySelectorAll<HTMLElement>('[data-demo]')) {
    let decision: Decision | null = null;
    let state: Delivery = 'accepted';
    const display = scene.querySelector('output')!;
    const initial = display.textContent;
    scene.addEventListener('click', (ev) => {
      if (!(ev.target instanceof Element)) return;
      const event = ev.target.closest<HTMLButtonElement>('[data-event]')?.dataset.event;
      if (event === 'reset') {
        decision = null;
        state = 'accepted';
        display.textContent = initial;
        return;
      }
      if (event === 'approve' || event === 'reject') {
        const d = decide(decision, event);
        decision = d.final;
        const effect =
          d.status === 'first'
            ? decision === 'approve'
              ? t('Одобрено.', 'Approved.')
              : t('Отклонено.', 'Rejected.')
            : d.status === 'repeat'
              ? t('Решение уже сохранено. Дубля нет.', 'Decision already stored. No duplicate.')
              : t(
                  'Конфликт 409: первое решение сохраняется.',
                  '409 conflict: the first decision stands.',
                );
        display.textContent =
          effect +
          ' ' +
          t('Записей в локальных исходящих: ', 'Local outbox entries: ') +
          d.entries +
          '.';
      }
      if (event === 'read' || event === 'delivered') {
        const late = state === 'read' && event === 'delivered';
        state = delivery(state, event);
        display.textContent = late
          ? t(
              'Статус: прочитано. Запоздалое событие «Доставлено» не изменило результат.',
              'Status: read. The late delivery event did not change it.',
            )
          : state === 'read'
            ? t(
                'Статус: прочитано. Теперь попробуйте «Доставлено».',
                'Status: read. Now try Delivered.',
              )
            : t(
                'Статус: доставлено. Отметки о прочтении пока нет.',
                'Status: delivered. No read receipt yet.',
              );
      }
    });
  }
  const modal = document.querySelector('dialog');
  const viewer = modal?.querySelector<HTMLElement>('.zoomed');
  if (modal?.showModal && viewer) {
    for (const a of document.querySelectorAll<HTMLAnchorElement>('[data-image]')) {
      a.addEventListener('click', (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0)
          return;
        event.preventDefault();
        const image = new Image();
        image.src = a.href;
        image.alt = a.querySelector('img')?.alt ?? '';
        const zoom = document.createElement('button');
        zoom.setAttribute('aria-label', t('Изменить масштаб', 'Toggle image zoom'));
        zoom.setAttribute('aria-pressed', 'false');
        zoom.append(image);
        zoom.addEventListener('click', () =>
          zoom.setAttribute('aria-pressed', String(zoom.getAttribute('aria-pressed') !== 'true')),
        );
        viewer.replaceChildren(zoom);
        modal.showModal();
        viewer.scrollTo(0, 0);
      });
    }
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.close();
    });
    modal.addEventListener('close', () => viewer.replaceChildren());
  }
}
