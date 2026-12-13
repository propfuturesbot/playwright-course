import { defineConfig } from '@playwright/test';
import path from 'node:path';

// The same two reporters as 41.2: line, and the raw results.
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
