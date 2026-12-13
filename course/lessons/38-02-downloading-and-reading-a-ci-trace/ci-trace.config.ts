import { defineConfig, devices } from '@playwright/test';

// The CI settings of this course, for one red test file.
export default defineConfig({
  testDir: '.',
  testMatch: '**/*.red.ts',
  retries: 1,
  reporter: [['html', { open: 'never' }], ['list']],
  use: {
    baseURL: 'http://localhost:4100',
    // A trace for the first retry only, as the docs advise.
    trace: 'on-first-retry',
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
