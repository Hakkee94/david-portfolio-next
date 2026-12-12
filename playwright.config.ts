import { defineConfig } from '@playwright/test';
import { chromePath } from './tools/browser.ts';
export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.ts',
  workers: 2,
  timeout: 30000,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4820',
    headless: true,
    launchOptions: { executablePath: chromePath, args: ['--disable-dev-shm-usage'] },
    reducedMotion: 'reduce',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'node tools/serve.mjs',
    url: 'http://127.0.0.1:4820/',
    reuseExistingServer: false,
  },
});
