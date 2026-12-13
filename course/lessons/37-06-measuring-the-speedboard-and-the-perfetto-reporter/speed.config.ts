import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '../37-02-shard-and-how-balancing-works/suite',
  outputDir: './test-results',
  fullyParallel: true,
  // The HTML report's Speedboard tab sorts tests by duration.
  reporter: [
    ['list'],
    ['html', { outputFolder: './playwright-report' }],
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
