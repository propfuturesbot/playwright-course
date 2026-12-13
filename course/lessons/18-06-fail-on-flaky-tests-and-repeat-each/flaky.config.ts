import { defineConfig, devices } from '@playwright/test';

// Only the flaky demo test. It ends in .flaky.ts so the
// course's main suite never runs it.
export default defineConfig({
  testDir: '.',
  testMatch: /.*\.flaky\.ts/,
  reporter: [['list'], ['html', { open: 'never' }]],
  // On CI a test that needed a retry fails the run.
  failOnFlakyTests: !!process.env.CI,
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
