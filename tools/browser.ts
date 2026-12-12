import { chromium } from '@playwright/test';
export const chromePath = process.env.CHROME_PATH;
export const launch = () =>
  chromium.launch({ executablePath: chromePath, args: ['--disable-dev-shm-usage'] });
