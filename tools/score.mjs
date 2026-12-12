import { writeFile, mkdir } from 'node:fs/promises';
import { launch } from 'chrome-launcher';
import lighthouse, { desktopConfig } from 'lighthouse';
import { preview } from './host.mjs';
await mkdir('artifacts', { recursive: true });
const chrome = await launch({
  chromePath: process.env.CHROME_PATH,
  chromeFlags: [
    '--headless',
    '--disable-dev-shm-usage',
    '--disable-background-networking',
    '--no-default-browser-check',
    '--no-first-run',
    ...(process.env.ISOLATED_CHROME === '1' ? ['--no-sandbox'] : []),
  ],
});
const report = [];
try {
  await preview(async (base) => {
    for (const [form, path] of [
      ['mobile', ''],
      ['desktop', ''],
      ['mobile', 'cases/rag-chat/'],
      ['mobile', 'en/'],
    ]) {
      const result = await lighthouse(
        base + path,
        {
          port: chrome.port,
          output: 'json',
          logLevel: 'error',
          onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
        },
        form === 'desktop' ? desktopConfig : undefined,
      );
      if (!result || result.lhr.runtimeError)
        throw Error(result?.lhr.runtimeError?.message || 'No report');
      const { audits, categories, lighthouseVersion, environment, fetchTime } = result.lhr;
      const row = {
        path,
        form,
        fetchTime,
        lighthouseVersion,
        userAgent: environment.networkUserAgent,
        scores: Object.fromEntries(Object.entries(categories).map(([k, v]) => [k, v.score * 100])),
        metrics: Object.fromEntries(
          [
            'first-contentful-paint',
            'largest-contentful-paint',
            'speed-index',
            'total-blocking-time',
            'cumulative-layout-shift',
          ].map((k) => [k, audits[k].numericValue]),
        ),
        flags: Object.values(audits)
          .filter((a) => a.score !== null && a.score < 0.9 && a.scoreDisplayMode !== 'informative')
          .map((a) => a.id),
      };
      console.log(row);
      report.push(row);
      await writeFile('artifacts/lighthouse.json', JSON.stringify(report, null, 2));
      await writeFile(
        'artifacts/lighthouse-' + form + '-' + (path || 'ru').replaceAll('/', '-') + '.json',
        result.report,
      );
      if (process.argv.includes('--one')) break;
    }
  });
} finally {
  await chrome.kill();
}
