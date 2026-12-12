import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { launch } from './browser.ts';
import { pages } from '../src/paths.ts';
import { strict as assert } from 'node:assert';
const browser = await launch();
try {
  const url = pathToFileURL(resolve('portable/David.html')).href;
  const errors: string[] = [];
  let count = 0;
  for (const width of [393, 1440]) {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      reducedMotion: 'reduce',
      offline: true,
    });
    page.setDefaultTimeout(4500);
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('request', (r) => {
      if (!r.url().startsWith(url) && !r.url().startsWith('data:')) errors.push(r.url());
    });
    try {
      await page.goto(url);
      await page.locator('.cutaway').click();
      await page.locator('summary:visible').first().click();
      assert((await page.locator('blockquote:visible').innerText()).includes('19:00'));
      await page.locator('.switch').click();
      await page.waitForURL(/#en-rag-chat~demo/);
      await page.locator('.shots a').first().click();
      await page.locator('.dismiss').click();
      await page.locator('dialog').waitFor({ state: 'hidden' });
      for (const p of pages) {
        await page.goto(url + '#' + p.lang + '-' + (p.id || 'home'));
        await page.waitForFunction(
          ([lang, hasCase]) =>
            document.documentElement.lang === lang && !!document.querySelector('.case') === hasCase,
          [p.lang, !!p.id],
        );
        await page.evaluate(async () => {
          for (const image of document.images) image.loading = 'eager';
          await Promise.all([...document.images].map((x) => x.decode()));
          await document.fonts.ready;
        });
        assert(
          await page.evaluate(
            () =>
              document.documentElement.scrollWidth <= window.innerWidth &&
              document.fonts.check('16px Onest', 'Hello'),
          ),
        );
        if (p.id) {
          await page.locator('.trace button').last().click();
          assert.equal(await page.locator('.trace .panel:visible').count(), 1);
        }
        if (p.id === 'n8n-ultimate') {
          await page.locator('[data-event=approve]').click();
          await page.locator('[data-event=reject]').click();
          assert((await page.locator('output').innerText()).includes('409'));
        }
        if (p.id === 'telegram-chat') {
          await page.locator('[data-event=read]').click();
          await page.locator('[data-event=delivered]').click();
          assert(
            (await page.locator('output').innerText()).includes(p.lang === 'ru' ? 'прочитано' : 'read'),
          );
        }
        count++;
      }
    } finally {
      if (errors.length) console.error(errors);
      await page.close();
    }
  }
  assert.deepEqual(errors, []);
  console.log(
    count + ' offline route × viewport checks, citation, language, dialog, review and delivery passed',
  );
} finally {
  await browser.close();
}
