import { createHash } from 'node:crypto';
import { projects } from './cases.ts';
import { profile, supplements } from './profile.ts';
import { arrow, mark, stackArt } from './art.ts';
import { practice, trace } from './demos.ts';
import { type Page, route, relative, html as h } from './paths.ts';
import { publicLink, type Project, type Local, type Lang } from './model.ts';

export const index = (i: number) => String(i + 1).padStart(2, '0');
export function assets(a: string) {
  return 'assets/' + a;
}
export function social(page: Page) {
  return 'social/' + page.lang + '-' + (page.id || 'home') + '.png';
}
export function author(l: Lang) {
  return profile.name[l];
}
export function meta(p: Page) {
  const project = projects.find((c) => c.id === p.id);
  const title =
    (project ? project.title + ' · ' + project.headline[p.lang] : profile.role[p.lang]) +
    ' | ' +
    author(p.lang);
  const description =
    project?.summary[p.lang] ??
    (p.lang === 'ru'
      ? 'Давид Агасян, Москва. Коммерческий фронтенд для Yango, личные проекты с поиском по документам, автоматизацией n8n и интеграцией API.'
      : 'David A., Moscow. Commercial frontend work for Yango, document retrieval, n8n automation and API integration projects.');
  return { title, description };
}
export function metadata(p: Page, base: URL) {
  const { title, description } = meta(p);
  const l = p.lang;
  const url = (lang: Lang) => new URL(route({ ...p, lang }), base).href;
  const structured = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': p.id ? 'TechArticle' : 'ProfilePage',
    url: url(l),
    name: title,
    description,
    inLanguage: l,
    [p.id ? 'author' : 'mainEntity']: { '@type': 'Person', name: author(l), sameAs: [profile.github] },
  }).replaceAll('<', '\\u003c');
  const hash = createHash('sha256').update(structured).digest('base64');
  return `<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'sha256-${hash}'; style-src 'self'; connect-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'; object-src 'none'">
  <meta name="referrer" content="no-referrer"><meta name="theme-color" content="#f6f5f0">
  <title>${h(title)}</title><meta name="description" content="${h(description)}">
  <meta name="robots" content="${base.protocol === 'https:' ? 'index,follow' : 'noindex,nofollow'}">
  <link rel="canonical" href="${url(l)}">
  <link rel="alternate" hreflang="ru" href="${url('ru')}"><link rel="alternate" hreflang="en" href="${url('en')}"><link rel="alternate" hreflang="x-default" href="${url('ru')}">
  <meta property="og:type" content="${p.id ? 'article' : 'website'}"><meta property="og:url" content="${url(l)}">
  <meta property="og:locale" content="${l === 'ru' ? 'ru_RU' : 'en_US'}"><meta property="og:locale:alternate" content="${l === 'ru' ? 'en_US' : 'ru_RU'}">
  <meta property="og:title" content="${h(title)}"><meta property="og:description" content="${h(description)}">
  <meta property="og:image" content="${new URL(social(p), base).href}"><meta property="og:image:alt" content="${h(title)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
  <script type="application/ld+json">${structured}</script>`;
}
export function render(
  p: Page,
  base: URL,
  dimensions: Record<string, { width: number; height: number }>,
) {
  const lang = p.lang;
  const ru = lang === 'ru';
  const other = ru ? 'en' : 'ru';
  const t = (ruText: string, enText: string) => (ru ? ruText : enText);
  const s = (a: Local) => h(a[lang]);
  const root = relative(p);
  const asset = (file: string) => root + assets(file);
  const url = (id = '', l = lang) => (id === p.id && l === lang ? '' : root + route({ lang: l, id }));
  const home = url();
  const ext = (href: string, label: string, cl = 'link') =>
    `<a class="${cl}" href="${h(href)}" rel="noreferrer">${h(label)}${arrow('external')}</a>`;
  const head = `<a class="skip" href="#main">${t('К содержанию', 'Skip to content')}</a><header id="top" class="wrap"><div class="bar">
 <a href="${home}#top" class="brand">${mark}${s(profile.name)}</a>
 <nav aria-label="${t('Основное меню', 'Main navigation')}">
 <a href="${home}#work">${t('Проекты', 'Work')}</a><a href="${home}#experience">${t('Опыт', 'Experience')}</a><a href="${home}#questions">${t('Вопросы', 'FAQ')}</a><a href="#contact">${t('Контакты', 'Contact')}</a></nav>
 <div class="utilities">${ext(profile.github, 'GitHub', 'git')}
 <a class="switch" data-lang href="${url(p.id, other)}" hreflang="${other}" lang="${other}" aria-label="${ru ? 'EN · English' : 'RU · Русский'}">${other.toUpperCase()}</a></div>
 </div></header>`;
  const footer = `<footer id="contact"><div class="wrap">
 <div class="section-title"><h2>${t('Связаться', 'Get in touch')}</h2><a class="back" href="#top">${t('Наверх', 'Back to top')} ${arrow('up')}</a></div>
 <div class="mail-row"><a href="mailto:${h(profile.mail)}">${h(profile.mail)} ${arrow('external')}</a><button type="button" class="copy" data-copy hidden aria-live="polite">${t('Скопировать', 'Copy email')}</button></div>
 <div class="footnote"><span>${s(profile.name)} · ${s(profile.city)}</span>${ext(profile.github, 'GitHub / Hakkee94')}</div></div></footer>`;
  function picture(c: Project, phone = false) {
    const kind = phone ? 'phone' : 'desktop';
    const file = c.id + '-' + kind + '.webp';
    const src = asset(file);
    const size = dimensions[file]!;
    return `<img class="${kind}" src="${src}" ${phone ? '' : 'srcset="' + asset(c.id + '-small.webp') + ' 720w, ' + src + ' ' + size.width + 'w" sizes="(max-width: 760px) 90vw, 58vw"'} alt="${t(phone ? 'Телефон: ' : 'Компьютер: ', phone ? 'Mobile: ' : 'Desktop: ')}${s(c.alt)}" loading="lazy" decoding="async" width="${size.width}" height="${size.height}">`;
  }
  function panel(c: Project, i: number) {
    const go = url(c.id);
    return `<article class="feature ${c.scenario}" id="${c.id}">
 <div class="blurb">
 <p class="label"><strong>${index(i)}</strong> ${s(c.topic)}</p>
 <h3><a href="${go}">${h(c.title)}</a></h3>
 <p>${s(c.summary)}</p>
 <p class="evidence">${c.scenario === 'citation' ? t('В разборе можно сравнить верный ответ, ошибку и случай, когда данных не хватает.', 'Try a correct answer, a misleading citation and a question the documents cannot answer.') : s(c.proof)}</p>
 <div class="actions"><a href="${go}" class="link" aria-label="${t('Разбор проекта', 'Case study')}: ${h(c.title)}">${t('Разбор проекта', 'Case study')} ${arrow()}</a>
 ${c.links[0]?.url === 'https://hakkee94.github.io/' + c.id + '/' ? ext(c.links[0].url, t('Демо', 'Demo')) : '<a class="link minor" href="' + go + '#demo">' + t('Попробовать', 'Try it') + arrow('down') + '</a>'}
 ${c.scenario === 'citation' ? '<a class="link minor" href="' + go + '#lab">Agent + MCP ' + arrow() + '</a>' : ''}</div>
 </div>
 <figure><a class="plate" href="${go}#product" aria-label="${t('Интерфейс', 'Interface')}: ${h(c.title)}">
 ${picture(c)}${c.scenario === 'status' ? picture(c, true) : ''}
 </a><figcaption>${s(c.caption)}</figcaption></figure>
 </article>`;
  }
  function moreProjects() {
    const otherWork = [
      [
        'https://github.com/Hakkee94/ai-flashcards',
        'AI Flashcards',
        t('Из конспекта в карточки · код на GitHub', 'Notes to flashcards · code on GitHub'),
      ],
      [
        'https://hakkee94.github.io/time-portal/',
        'TIME PORTAL',
        t('24 города, по шесть дат в каждом', '24 cities, six dates per city'),
      ],
      [
        'https://hakkee94.github.io/life-os/',
        'LIFE OS',
        t('Планировщик · данные сбрасываются при обновлении', 'Demo planner · resets on reload'),
      ],
    ] as const;
    return `<aside class="more" aria-labelledby="more-h"><h3 id="more-h" class="label">${t('Другие проекты', 'Other projects')}</h3>
    <ul>${otherWork
      .map(([target, name, caption]) => {
        const href = publicLink.parse(target);
        return `<li><a href="${h(href)}" rel="noreferrer"><strong>${h(name)} ${arrow('external')}</strong><span>${h(caption)}</span></a></li>`;
      })
      .join('')}</ul></aside>`;
  }
  function intro() {
    return `<main id="main" class="wrap">
 <section class="hero"><div class="intro">
 <p class="label pin">${arrow('pin')} ${s(profile.city)}</p>
 <h1>${s(profile.role).replace(ru ? ' AI-' : ' Developer', ru ? '<br>AI-' : '<br>Developer')}<span class="period">.</span></h1>
 <p class="lead">${s(profile.lead)}</p>
 <a href="#experience" class="commercial">${s(profile.commercial)}${arrow('down')}</a>
 <div class="actions"><a class="primary" href="#work">${t('Смотреть проекты', 'View projects')}${arrow('down')}</a><a class="link" href="#contact">${t('Связаться', 'Get in touch')}${arrow('down')}</a></div>
 </div>
 <a class="cutaway" href="${url('rag-chat')}#demo">${stackArt()}<span class="art-caption"><span class="label">RAG Chat</span> <span>${t('Сверить ответ с источником', 'Verify against the source')} ${arrow()}</span></span></a>
 </section>
 <section id="work" aria-labelledby="work-h"><div class="section-title"><h2 id="work-h">${t('Избранные проекты', 'Selected work')}</h2><span class="label">${t('Личные проекты и тестовое задание', 'Personal projects and take-home work')}</span></div>
 ${projects.map(panel).join('')}${moreProjects()}</section>
 <section id="experience" class="bio">
 <div><p class="label">${t('Коммерческий опыт', 'Commercial work')}</p><h2>${t('Страницы Yango', 'Yango web pages')}</h2></div>
 <div class="resume"><p class="big">${s(profile.background)}</p>
 <details><summary>${t('В каких странах?', 'Which countries?')}${arrow('plus')}</summary><p>${t('Перу, Кот-д’Ивуар, Боливия, Венесуэла, Пакистан, Сенегал, Гана, Намибия, Эфиопия, Азербайджан и Гватемала.', 'Peru, Côte d’Ivoire, Bolivia, Venezuela, Pakistan, Senegal, Ghana, Namibia, Ethiopia, Azerbaijan and Guatemala.')}</p></details>
 </div>
 <div><p class="label">${t('Переход к AI', 'Moving into AI')}</p><h2>${t('От страницы к ответу', 'From pages to answers')}</h2></div>
 <div class="resume"><p class="big">${s(profile.practice)}</p>
 <p>${t('Для разработки использую Codex и Z-Code. Задаю сценарий, выбираю подход и проверяю, что получается. В разборах проектов отдельно отмечаю, что собрал и проверил AI-агент.', 'I use Codex and Z-Code to develop software. I define a scenario, choose an approach and check the result. The case studies identify the builds and tests run by a coding agent.')}</p>
 <ul class="skills">${profile.skills.map((a) => `<li><a href="${url(a.id)}">${s(a.label)} ${arrow()}</a></li>`).join('')}</ul></div>
 </section>
 <section class="faq" id="questions"><h2>${t('Частые вопросы', 'Questions')}</h2><div>${profile.questions.map((q) => `<details><summary>${s(q.q)}${arrow('plus')}</summary><p>${s(q.a)}</p></details>`).join('')}</div></section>
 </main>`;
  }
  function evidence(c: Project) {
    const metrics =
      c.scenario === 'citation'
        ? `<dl class="metrics"><div><dt>${t('Нужный фрагмент в первой пятёрке', 'Supporting passage in top five')}</dt><dd>13/13 <small>${t('было 12/13', 'up from 12/13')}</small></dd></div><div><dt>${t('Полный верный ответ с верной ссылкой', 'Complete, correct answer and citation')}</dt><dd>1/13 <small>${t('было 1/13', 'unchanged')}</small></dd></div></dl>`
        : '';

    const count = t('Проверки агента', 'Agent-run checks');
    const runs =
      c.scenario === 'citation'
        ? t(
            '54 теста в исходной версии, 70 в ветке audit/portfolio. Исправления и сравнительный прогон выполнил AI-агент.',
            '54 tests in the baseline and 70 in the audit/portfolio branch. A coding agent ran the comparison and implemented the fixes.',
          )
        : '';
    const extra =
      c.scenario === 'status'
        ? t(
            'В серверной версии /api/ai получает выбранные сообщения и обращается к совместимой модели. В публичной статической сборке этого маршрута нет.',
            'On the server build, /api/ai takes selected messages and calls a compatible model. That endpoint does not exist in the public static build.',
          )
        : c.scenario === 'review'
          ? t(
              'В кабинете шесть направлений: поддержка, продажи, документы, исследование, письма и мониторинг. В последнем модель не участвует.',
              'The console covers support, sales, documents, research, email and monitoring. The monitoring workflow uses no model.',
            )
          : '';
    return `<section id="findings" class="notes"><h2>${t('Что показала проверка', 'What the checks showed')}</h2>
 ${[
   [t('Решение', 'Decision'), c.proof[lang] + ' ' + c.challenge[lang], extra],
   [count, runs, c.outcome[lang]],
   [t('Ограничения', 'Limits'), c.limits[lang]],
 ]
   .map(
     ([heading, ...paras], j) =>
       `<article><h3>${heading}</h3><div>${paras
         .filter(Boolean)
         .map((a) => '<p>' + h(a!) + '</p>')
         .join('')}${j === 1 ? metrics : ''}</div></article>`,
   )
   .join('')}</section>`;
  }
  function related() {
    return `<section id="lab" class="lab"><p class="label">${t('Связанные эксперименты', 'Related experiments')}</p>
 <h2>${t('Тот же индекс, другой вход', 'Same index, different entry points')}</h2>
 <p>${t('Две отдельные программы читают JSON-индекс RAG Chat. Это альтернативные способы поиска, их не нужно запускать вместе.', 'Two separate tools read the JSON index produced by RAG Chat. They are alternative ways to search it, not services that must run together.')}</p>
 ${supplements.map((a) => `<details><summary>${a.name} ${arrow('plus')}</summary><div><p><strong>${s(a.flow)}</strong></p><p>${s(a.description)}</p><p>${s(a.limits)}</p>${ext(a.url, 'GitHub / ' + a.name)}</div></details>`).join('')}</section>`;
  }
  function detail(c: Project) {
    const i = projects.indexOf(c);
    const next = projects[(i + 1) % projects.length]!;
    return `<main id="main" class="wrap case ${c.scenario}">
 <div class="breadcrumb"><a class="link" href="${home}#${h(c.id)}">${arrow('left')}${t('Все проекты', 'All projects')}</a><span class="label">${index(i)} / ${String(projects.length).padStart(2, '0')}</span></div>
 <section class="case-head"><div><p class="label">${s(c.topic)}</p><h1>${h(c.title)}<span class="period">.</span></h1><p class="headline">${s(c.headline)}</p></div><div>
 <p class="lead">${s(c.summary)}</p><p class="case-status">${s(c.status)}</p><p class="code">${h(c.stack)}</p>
 ${c.scenario === 'citation' ? '<p class="byline">' + t('Я сверил время закрытия кухни с документом. Исправления и тесты выполнил AI-агент.', 'I checked the kitchen closing time against the source. A coding agent made the fixes and ran the tests.') + '</p>' : ''}
 ${c.scenario === 'review' ? '<p class="byline">' + t('По моему заданию AI-агент собрал процессы и проверил их на тестовых данных.', 'A coding agent built these workflows to my brief and checked them with sample data.') + '</p>' : ''}
 ${c.links.length ? '<div class="actions">' + c.links.map((a) => ext(a.url, a.label[lang])).join('') + '</div>' : ''}</div></section>
 <nav class="sections" aria-label="${t('В этом проекте', 'In this case')}"><a href="#demo">${t('Попробовать', 'Try it')}${arrow('down')}</a><a href="#product">${t('Интерфейс', 'Screens')}</a><a href="#path">${t('Архитектура', 'Architecture')}</a><a href="#findings">${t('Проверки', 'Tests')}</a>${c.scenario === 'citation' ? '<a href="#lab">Agent / MCP</a>' : ''}</nav>
 ${practice(c, lang)}
 <figure id="product"><div class="shots">${[false, true].map((m) => `<a href="${asset(c.id + '-' + (m ? 'phone' : 'desktop') + '.webp')}" data-image aria-label="${m ? t('Увеличить мобильный интерфейс', 'Enlarge phone screenshot') : t('Увеличить основной интерфейс', 'Enlarge desktop screenshot')}">${picture(c, m)}${arrow('zoom')}</a>`).join('')}</div>
 <figcaption>${s(c.caption)} <strong>${t('Нажмите на снимок, чтобы увеличить.', 'Select a screenshot to enlarge it.')}</strong></figcaption></figure>
 ${trace(c, lang)}${evidence(c)}${c.scenario === 'citation' ? related() : ''}
 <a class="next" href="${url(next.id)}"><span class="label">${t('Следующий проект', 'Next case')}</span><span>${h(next.title)} ${arrow()}</span></a>
 </main>
 <dialog aria-label="${t('Снимок интерфейса', 'Screenshot')}"><form method="dialog"><button class="dismiss">${t('Закрыть', 'Close')} ${arrow('close')}</button></form><div class="zoomed"></div></dialog>`;
  }
  const project = projects.find((c) => c.id === p.id);
  const script = project ? 'case.js' : 'home.js';
  return `<!doctype html><html lang="${lang}"><head>${metadata(p, base)}
 <link rel="icon" type="image/svg+xml" href="${asset('mark.svg')}">
 <link rel="preload" as="font" type="font/woff2" crossorigin href="${asset('onest-latin.woff2')}">
 ${ru ? '<link rel="preload" as="font" type="font/woff2" crossorigin href="' + asset('onest-cyrillic.woff2') + '">' : ''}
 <link rel="stylesheet" href="${asset('style.css')}"><noscript><link rel="stylesheet" href="${asset('read.css')}"></noscript><script src="${asset(script)}" defer></script></head><body>${head}${project ? detail(project) : intro()}${footer}</body></html>`;
}
