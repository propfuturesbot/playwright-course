import { defineConfig } from '@playwright/test';
import os from 'node:os';
import path from 'node:path';

const baseURL = 'http://localhost:4100';

// One run, two reports: Playwright's HTML report and the raw
// Allure results, with the run's context in environmentInfo.
export default defineConfig({
  testDir: '.',
  reporter: [
    ['line'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    [
      'allure-playwright',
      {
        resultsDir: path.join(__dirname, 'allure-results'),
        environmentInfo: {
          browser: 'chromium',
          base_url: baseURL,
          os_platform: os.platform(),
          node_version: process.version,
        },
      },
    ],
  ],
  use: { baseURL, trace: 'retain-on-failure' },
  webServer: {
    command: 'npm start',
    cwd: '../../../app',
    env: {
      ORDERLY_DB: ':memory:',
      ORDERLY_SEED_DATE: '2026-01-15',
    },
    url: 'http://localhost:4100/api/health',
    reuseExistingServer: !process.env.CI,
  },
});
