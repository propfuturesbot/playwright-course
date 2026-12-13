import { defineConfig } from '@playwright/test';
import path from 'node:path';

// allure-playwright writes one result file per test per run.
export default defineConfig({
  testDir: '.',
  reporter: [
    ['line'],
    [
      'allure-playwright',
      { resultsDir: path.join(__dirname, 'allure-results') },
    ],
  ],
  use: { baseURL: 'http://localhost:4100' },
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
