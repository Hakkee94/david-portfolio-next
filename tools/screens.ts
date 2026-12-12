import { mkdir } from 'node:fs/promises';
import { launch } from './browser.ts';
import { preview } from './host.mjs';
import { projects } from '../src/cases.ts';

const dir = 'docs/screens/';
await mkdir(dir, { recursive: true });
const browser = await launch();
try {
  await preview(async (base) => {
    for (const [width, height, label] of [
      [1440, 900, 'desktop'],
      [393, 852, 'phone'],
      [3840, 2160, '4k'],
    ] as const) {
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
      async function visit(path: string) {
        await page.goto(base + path);
        await page.evaluate(async () => {
          for (const item of document.images) item.loading = 'eager';
          await Promise.all([...document.images].map((item) => item.decode()));
          await document.fonts.ready;
        });
      }
      async function save(name: string, fullPage = false) {
        await page.mouse.move(1, 1);
        await page.screenshot({ path: dir + name + '.jpg', quality: 88, fullPage });
      }
      async function align(selector: string) {
        await page
          .locator(selector)
          .evaluate((node) =>
            window.scrollTo({
              top: window.scrollY + node.getBoundingClientRect().top - (node.id === 'path' ? 0 : 20),
              behavior: 'instant',
            }),
          );
      }
      await visit('');
      if (label === '4k') {
        await save('desktop-4k');
        await page.close();
        continue;
      }
      await page.screenshot({ path: dir + label + '.png' });
      await save(label + '-full', true);
      await visit('en/');
      await save(label + '-en');
      for (const project of projects) {
        const prefix = project.id + '-' + label;
        await visit('cases/' + project.id + '/');
        if (project.scenario === 'citation')
          await page.locator('.proof summary:visible').first().click();
        if (project.scenario === 'review') {
          await page.locator('[data-event=approve]').click();
          await page.locator('[data-event=approve]').click();
        }
        if (project.scenario === 'status') {
          await page.locator('[data-event=read]').click();
          await page.locator('[data-event=delivered]').click();
        }
        await align('#demo');
        await save(prefix);
        if (project.scenario === 'citation') {
          await page.locator('.demo-body [data-choice]').nth(1).click();
          await page.locator('.proof summary:visible').first().click();
          await align('#demo');
          await save(prefix + '-mismatch');
          await page.locator('.trace button').last().click();
          await align('#path');
          await save(prefix + '-architecture');
        }
      }
      await page.close();
    }
  });
} finally {
  await browser.close();
}
console.log('Saved desktop, mobile, 4K and case evidence under ' + dir);
