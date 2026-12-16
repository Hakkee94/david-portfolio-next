import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { pages, route } from '../src/paths.ts';
import { projects } from '../src/cases.ts';
import { profile } from '../src/profile.ts';
const sizes = [
  [320, 640],
  [393, 852],
  [768, 1024],
  [1024, 760],
  [1440, 900],
  [3840, 2160],
] as const;
const scripts = new WeakMap<Page, string[]>();
test.beforeEach(({ page }) => {
  const errors: string[] = [];
  scripts.set(page, errors);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (req) => {
    if (!req.url().startsWith('http://127.0.0.1:4820/')) errors.push(req.url());
  });
  page.on('response', (resp) => {
    if (resp.status() >= 400) errors.push(resp.url());
  });
});
test.afterEach(({ page }) => expect(scripts.get(page)).toEqual([]));
async function dimensions(page: Page) {
  return await page.evaluate(async () => {
    for (const image of document.images) image.loading = 'eager';
    await Promise.all([...document.images].map((img) => img.decode()));
    await document.fonts.ready;
    return {
      overflow: document.documentElement.scrollWidth > window.innerWidth,
      images: [...document.images].every((img) => img.naturalWidth > 0 && img.alt),
      overflowControls: [
        ...document.querySelectorAll(
          'button:not([hidden]),a:not(.plate,.skip),summary,h1,h2,.trace code',
        ),
      ]
        .filter((el) => el.clientWidth && el.scrollWidth > el.clientWidth + 4)
        .map((n) => n.textContent?.slice(0, 36)),
    };
  });
}
for (const [width, height] of sizes) {
  test('Layout and assets / ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const p of pages) {
      const res = await page.goto('/' + route(p));
      expect(res?.status()).toBe(200);
      expect(await dimensions(page), route(p)).toEqual({
        overflow: false,
        images: true,
        overflowControls: [],
      });
      await expect(page.locator('html')).toHaveAttribute('lang', p.lang);
      if (p.lang === 'en') expect(await page.locator('body').innerText()).not.toMatch(/[а-яё]/i);
      if (!p.id) await expect(page.locator('.intro .primary')).toBeInViewport();
      expect(
        await page
          .locator('.hero,.case-head')
          .first()
          .evaluate((el) => getComputedStyle(el).transitionDuration),
      ).toBe('0s');
    }
  });
}
for (const p of pages)
  for (const width of [393, 1440]) {
    test('Axe / ' + (route(p) || 'home') + ' / ' + width, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/' + route(p));
      await dimensions(page);
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])])).toEqual(
        [],
      );
    });
  }
for (const lang of ['ru', 'en'] as const) {
  const start = lang === 'ru' ? '/' : '/en/';
  test('Recruiter path ' + lang, async ({ page }) => {
    await page.goto(start);
    await page.keyboard.press('Tab');
    await expect(page.locator('.skip')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#main$/);
    await page.locator('.commercial').click();
    await expect(page).toHaveURL(/#experience$/);
    await page.locator('.resume summary').click();
    await expect(page.locator('.resume details p')).toContainText(
      lang === 'ru' ? 'Гватемала' : 'Guatemala',
    );
    for (const q of await page.locator('.faq summary').all()) {
      await q.click();
      await q.press('Enter');
    }
    await page.locator('.intro .link').click();
    await expect(page.locator('.mail-row a')).toBeInViewport();
    await expect(page.locator('.mail-row a')).toHaveAttribute('href', 'mailto:' + profile.mail);
    await page.locator('.back').click();
    await expect(page.locator('.brand')).toBeInViewport();
    await page.locator('.primary').click();
    await expect(page.locator('#work-h')).toBeInViewport();
    await page.locator('.feature .link').first().click();
    await expect(page).toHaveURL(/rag-chat\/$/);
    await page.locator('.breadcrumb a').click();
    await expect(page.locator('#rag-chat')).toBeInViewport();
  });
  test('Public project destinations ' + lang, async ({ page }) => {
    await page.goto(start);
    await expect(page.locator('a[href*="case-zero"]')).toHaveCount(0);
    expect(
      await page.locator('.more a').evaluateAll((links) => links.map((a) => a.getAttribute('href'))),
    ).toEqual([
      'https://github.com/Hakkee94/ai-flashcards',
      'https://hakkee94.github.io/time-portal/',
      'https://hakkee94.github.io/life-os/',
    ]);
    await page.locator('#rag-chat a[href$="#lab"]').click();
    await expect(page.locator('#lab')).toBeInViewport();
    await expect(page.locator('#lab details')).toHaveCount(2);
    await expect(page.locator('a[href$="/tests/citations.test.mjs"]')).toHaveCount(1);
    await page.goto(start + 'cases/n8n-ultimate/');
    await expect(page.locator('.trace .label')).toContainText('GitHub 48a93fc');
    await expect(page.locator('a[href$="/n8n-ultimate/blob/main/TESTING.md"]')).toHaveCount(1);
  });
  test('Evidence replay ' + lang, async ({ page }) => {
    await page.goto(start);
    await page.locator('.cutaway').click();
    await expect(page).toHaveURL(/rag-chat\/#demo$/);
    const scene = page.locator('.demo-body');
    for (const [i, text] of ['19:00', 'EMBED_BASE', '20:15'].entries()) {
      const pick = scene.locator('[data-choice]').nth(i);
      await pick.click();
      await expect(pick).toHaveAttribute('aria-pressed', 'true');
      const chosen = scene.locator('[data-panel]:visible');
      await chosen.locator('summary').press('Enter');
      await expect(chosen.locator('blockquote')).toContainText(text);
      expect(await chosen.locator('.conclusion').innerText()).toBeTruthy();
    }
    await page.locator('.switch').click();
    await expect(page).toHaveURL(/rag-chat\/#demo$/);
    await expect(page.locator('html')).toHaveAttribute('lang', lang === 'ru' ? 'en' : 'ru');
    for (const question of await page.locator('#lab summary').all()) {
      await question.click();
    }
    await expect(page.locator('#lab details[open]')).toHaveCount(2);
  });
  test('Approval branch ' + lang, async ({ page }) => {
    await page.goto(start + 'cases/n8n-ultimate/#demo');
    for (const [event, n] of [
      ['approve', '1.'],
      ['approve', '1.'],
      ['reject', '409'],
      ['reset', '0'],
      ['reject', '0.'],
      ['approve', '409'],
    ]) {
      await page.locator('[data-event="' + event + '"]').click();
      await expect(page.locator('output')).toContainText(n!);
    }
  });
  test('Late event ' + lang, async ({ page }) => {
    await page.goto(start + 'cases/telegram-chat/#demo');
    for (const name of ['read', 'delivered']) await page.locator('[data-event="' + name + '"]').click();
    await expect(page.locator('output')).toContainText(lang === 'ru' ? 'прочитано' : 'read');
    await page.locator('[data-event=reset]').click();
    await expect(page.locator('output')).toContainText(lang === 'ru' ? 'принято' : 'accepted');
  });
  for (const c of projects) {
    test('Architecture, zoom, navigation / ' + lang + ' ' + c.id, async ({ page }) => {
      await page.goto(start + 'cases/' + c.id + '/');
      const steps = page.locator('.trace button');
      await expect(steps).toHaveCount(c.stages.length);
      for (const [i, s] of c.stages.entries()) {
        await steps.nth(i).click();
        await expect(page.locator('.trace .panel:visible code')).toHaveText(s.source);
      }
      await steps.last().press('ArrowRight');
      await expect(steps.first()).toBeFocused();
      for (const link of await page.locator('.shots a').all()) {
        await link.click();
        await expect(page.locator('dialog')).toBeVisible();
        const zoom = page.locator('.zoomed button');
        await zoom.click();
        await expect(zoom).toHaveAttribute('aria-pressed', 'true');
        await page.keyboard.press('Escape');
        await expect(page.locator('dialog')).not.toBeVisible();
        await expect(link).toBeFocused();
      }
      await page.locator('.next').click();
      await expect(page.locator('h1')).not.toContainText(c.title);
    });
  }
}
test('Real touch events in a 393 CSS-pixel viewport', async ({ browser }) => {
  const ctx = await browser.newContext({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 393, height: 852 },
    deviceScaleFactor: 3,
    reducedMotion: 'reduce',
  });
  try {
    const p = await ctx.newPage();
    await p.goto('http://127.0.0.1:4820/');
    await p.locator('.cutaway').tap();
    await p.locator('summary:visible').first().tap();
    await expect(p.locator('blockquote:visible')).toContainText('19:00');
    await p.locator('.trace button').last().tap();
    await expect(p.locator('.trace code:visible')).toHaveText('lib/rag/citations.ts');
    await p.locator('.shots a').last().tap();
    await p.locator('.dismiss').tap();
    await expect(p.locator('dialog')).not.toBeVisible();
  } finally {
    await ctx.close();
  }
});
test('Readable without JavaScript', async ({ browser }) => {
  const c = await browser.newContext({ javaScriptEnabled: false });
  try {
    const p = await c.newPage();
    await p.goto('http://127.0.0.1:4820/');
    await p.locator('.cutaway').click();
    await expect(p.locator('.trace .panel:visible')).toHaveCount(6);
    await p.locator('.proof summary').first().click();
    await expect(p.locator('blockquote').first()).toContainText('19:00');
  } finally {
    await c.close();
  }
});
test('Loopback server is read only and only serves expected public files', async ({ request }) => {
  expect((await request.get('/private/career/')).status()).toBe(404);
  expect((await request.post('/')).status()).toBe(405);
  expect((await request.get('/assets/style.css')).headers()['x-content-type-options']).toBe('nosniff');
});

test('Email remains selectable if clipboard permission is denied', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async () => {
          throw Error('Denied');
        },
      },
    });
  });
  await page.goto('/#contact');
  await page.locator('[data-copy]').click();
  await expect(page.locator('[data-copy]')).toHaveText('Скопируйте выделенный адрес');
  expect(await page.evaluate(() => window.getSelection()?.toString().trim())).toBe(profile.mail);
});
test('With normal motion the first render waits for no animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await expect(page.locator('.intro h1')).toBeInViewport();
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  await page.locator('.cutaway').hover();
  await expect(page.locator('.cutaway .paper')).not.toHaveCSS('transform', 'none');
});

test('First-party crawler files can be read under the site CSP', async ({ page }) => {
  await page.goto('/');
  const result = await page.evaluate(async () =>
    Promise.all(
      ['/robots.txt', '/sitemap.xml'].map(async (url) => {
        const response = await fetch(url);
        return [response.status, await response.text()] as const;
      }),
    ),
  );
  expect(result.map((r) => r[0])).toEqual([200, 200]);
  expect(result[0]![1]).toContain('User-agent: *');
  expect(result[1]![1].match(/<loc>/g) ?? []).toHaveLength(pages.length);
});
