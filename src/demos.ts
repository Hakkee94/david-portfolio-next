import { arrow } from './art.ts';
import { html } from './paths.ts';
import type { Lang, Project } from './model.ts';
export function practice(p: Project, lang: Lang) {
  const ru = lang === 'ru';
  const t = (a: string, b: string) => (ru ? a : b);
  const intro = t('Симуляция · готовые данные, без API', 'Simulation · fixed examples, no API');
  const box = (content: string) =>
    `<section class="practice" id="demo" aria-labelledby="demo-h"><div class="practice-head"><p class="label">${intro}</p><h2 id="demo-h">${html(p.demoTitle[lang])}</h2><noscript><p>${t('Без JavaScript ниже доступны описания шагов и результаты проверок.', 'Without JavaScript, the steps and findings remain readable below.')}</p></noscript></div>${content}</section>`;
  if (p.scenario === 'citation') {
    const examples = [
      [
        t('Совпадение', 'Match'),
        t('Во сколько закрывается кухня?', 'When does the kitchen close?'),
        t('В 19:00', 'At 19:00'),
        t('Правила офиса.md', 'Office rules · translated'),
        t(
          'Кухня закрывается в 19:00. После этого холодильник блокируется автоматикой до утра.',
          'The kitchen closes at 19:00. The refrigerator then locks automatically until morning.',
        ),
        t(
          'Время совпадает. Это реконструкция моей ручной проверки, а не новый ответ модели.',
          'The time matches. This reconstructs my manual check, not a fresh model response.',
        ),
      ],
      [
        t('Ошибка', 'Error'),
        t('Где задаётся адрес сервиса эмбеддингов?', 'Which setting points to the embedding service?'),
        'LLM_BASE',
        t('О проекте rag-chat.md', 'About rag-chat · translated'),
        t(
          '…LLM_BASE, LLM_MODEL, LLM_API_KEY для генерации, EMBED_BASE, EMBED_MODEL, EMBED_API_KEY для эмбеддингов.',
          '…LLM_BASE, LLM_MODEL, LLM_API_KEY for generation, EMBED_BASE, EMBED_MODEL, EMBED_API_KEY for embeddings.',
        ),
        t(
          'Ошибка. Ссылка ведёт в нужный раздел, но правильная переменная EMBED_BASE. Сокращённый ответ из локального прогона №9.',
          'Incorrect. The link opens the right section, but the variable is EMBED_BASE. Condensed from local test case 9.',
        ),
      ],
      [
        t('Нет данных', 'No data'),
        t('В каком году открылась библиотека «Юг»?', 'What year did the South library open?'),
        '',
        t('Юг.md', 'South · translated'),
        t(
          'Филиал «Юг». Библиотека принимает возврат книг до 20:15 с понедельника по пятницу. Суббота и воскресенье — выходные.',
          'South branch. Books can be returned by 20:15, Monday to Friday. Closed on Saturday and Sunday.',
        ),
        t(
          'В документе есть часы работы, но нет года открытия. В прогоне №15 модель вернула только метку. Нужен явный ответ: «Данных нет».',
          'The passage gives opening hours but no opening year. In test 15 the model returned only a citation. It should have said the information was missing.',
        ),
      ],
    ];
    return box(`<div class="demo-body citation" data-switch><div class="choices" role="group" aria-label="${t('Выберите вопрос', 'Choose a question')}">${examples.map((a, i) => `<button data-choice aria-controls="eg-${i}" aria-pressed="${!i}">${a[0]}</button>`).join('')}</div>
    ${examples
      .map(
        (
          [name, q, reply, doc, excerpt, meaning],
          i,
        ) => `<article id="eg-${i}" class="panel" data-panel><h3>${q}</h3>
    <details class="proof"><summary><span>${reply} <b>[1]</b></span><span class="reveal">${t('Проверить источник', 'Check the source')} ${arrow('plus')}</span></summary>
    <div><small class="label">${doc}</small><blockquote>${excerpt}</blockquote><p class="conclusion">${meaning}</p></div></details><span class="sr">${name}</span></article>`,
      )
      .join('')}
    </div>`);
  }
  if (p.scenario === 'review')
    return box(`<div class="demo-body" data-demo="review"><p class="label">${t('Черновик письма', 'Email draft')} / 01</p><h3>${t('Пришлём расчёт в пятницу.', 'We’ll send the estimate on Friday.')}</h3><div class="choices">
  <button data-event="approve">${t('Одобрить', 'Approve')}</button><button data-event="reject">${t('Отклонить', 'Reject')}</button><button data-event="reset">${t('Начать заново', 'Reset')}</button></div><output aria-live="polite">${t('Попробуйте одобрить письмо дважды. Сейчас в локальных исходящих 0 записей.', 'Try approving twice. Local outbox: 0 entries.')}</output><small>${t('Внешняя отправка не предусмотрена.', 'No external delivery is possible.')}</small></div>`);
  if (p.scenario === 'status')
    return box(`<div class="demo-body" data-demo="status"><p class="label">${t('Исходящее сообщение', 'Outgoing message')} / 01</p><h3>${t('Макет готов. Посмотришь?', 'The mockup is ready. Could you take a look?')}</h3>
  <div class="choices"><button data-event="read">${t('Прочитано', 'Read')}</button><button data-event="delivered">${t('Доставлено', 'Delivered')}</button><button data-event="reset">${t('Сбросить', 'Reset')}</button></div><output aria-live="polite">${t('Статус: принято. Выберите «Прочитано», а затем «Доставлено».', 'Status: accepted. Choose Read, then Delivered.')}</output>
  <small>${t('Каждая кнопка имитирует событие для одного сообщения.', 'Each button simulates an event for the same message.')}</small></div>`);
  return box(
    `<div class="demo-body"><a href="#path">${t('Пройти по шагам', 'Follow the steps')} ${arrow()}</a></div>`,
  );
}
export function trace(p: Project, lang: Lang) {
  const t = (a: string, b: string) => (lang === 'ru' ? a : b);
  return `<section id="path" class="trace" aria-labelledby="trace-h"><p class="label">${t('Архитектура', 'Architecture')} / ${
    p.scenario === 'citation'
      ? html(p.revision)
          .replace(' → ', ' → ' + t('локально', 'local') + ' ')
          .replace(/^/, 'GitHub ')
      : (p.scenario === 'review' ? t('локально', 'local') : 'GitHub') + ' ' + html(p.revision)
  }</p><h2 id="trace-h">${t('Путь данных', 'Data flow')}</h2>
 <p>${t('Выберите шаг, чтобы увидеть его задачу и место в коде.', 'Select a step to see its job and where to find it in the code.')}</p>
 <div data-switch><ol aria-label="${t('Этапы обработки', 'Processing stages')}">${p.stages.map((s, i) => `<li><button data-choice aria-controls="stage-${i}" aria-pressed="${!i}"><span class="index">0${i + 1}</span> <span>${html(s.name[lang])}</span></button></li>`).join('')}</ol>
 <div aria-live="polite" aria-atomic="true">${p.stages.map((s, i) => `<article class="panel" data-panel id="stage-${i}"><div><h3>${html(s.name[lang])}</h3><code>${html(s.source)}</code></div><p>${html(s.detail[lang])}</p></article>`).join('')}</div>
 </div></section>`;
}
