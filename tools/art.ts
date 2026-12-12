import { mkdir } from 'node:fs/promises';
import { launch } from './browser.ts';
import { preview } from './host.mjs';
import { pages, route } from '../src/paths.ts';
import { social } from '../src/pages.ts';
await mkdir('static/social', { recursive: true });
const browser = await launch();
try {
  await preview(async (base) => {
    for (const p of pages) {
      const screen = await browser.newPage({
        bypassCSP: true,
        viewport: { width: 1200, height: 630 },
        reducedMotion: 'reduce',
      });
      await screen.goto(base + route(p));
      await screen.evaluate(async () => {
        if (document.querySelector('.hero')) {
          document
            .querySelectorAll('.bar nav,.bar .utilities,.intro .actions,.art-caption,.commercial,.pin')
            .forEach((el) => el.remove());
        } else {
          document
            .querySelectorAll(
              '.bar nav,.bar .utilities,.case-head>div:last-child,.breadcrumb,.sections,.practice',
            )
            .forEach((el) => el.remove());
          const image = document.querySelector<HTMLImageElement>('.shots .desktop')!;
          image.loading = 'eager';
          image.removeAttribute('srcset');
          document.querySelector('.case-head')!.append(image);
          await image.decode();
        }
        await document.fonts.ready;
      });
      await screen.addStyleTag({
        content:
          '.bar{height:94px}.brand{font-size:29px}.case-head,.hero{display:grid;grid-template-columns:55% 45%;height:522px;padding:0;align-items:center}.stack{height:495px}.intro h1,.case-head h1{font-size:80px;margin:.2em 0}.lead{font-size:23px}.case-head{grid-template-columns:52% 57%;gap:0}.case-head img{width:100%;border:24px solid var(--mat);border-radius:8px}.case-head h1{font-size:73px}.case-head .label{font-size:18px}.case-head .headline{font-size:31px} #work,#product{display:none}',
      });
      await screen.evaluate(() => document.fonts.ready);
      await screen.screenshot({ path: 'static/' + social(p) });
      await screen.close();
    }
  });
} finally {
  await browser.close();
}
