import { defineConfig } from '@playwright/test';

const prefix = process.env.NEXT_PUBLIC_BASE_PATH ?? '/tjp-aquifer';
const baseURL = `http://127.0.0.1:4173${prefix}/`;

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  workers: 2,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL, actionTimeout: 8000, trace: 'retain-on-failure', launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE } },
  webServer: { command: 'npm run preview', url: baseURL, reuseExistingServer: !process.env.CI },
});
