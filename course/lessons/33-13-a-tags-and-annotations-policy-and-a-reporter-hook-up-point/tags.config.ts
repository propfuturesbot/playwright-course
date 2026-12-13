import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  // The reporter hook-up point: one line per integration.
  reporter: [['list'], ['./tag-reporter.ts']],
  use: {
    baseURL: 'http://localhost:4100',
    ...devices['Desktop Chrome'],
  },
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
