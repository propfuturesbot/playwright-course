import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  testMatch: /.*\.spec\.ts/,
  // Two worker processes. Files go out in parallel,
  // the tests inside one file run in order in one worker.
  workers: 2,
  fullyParallel: false,
  // perfetto: a timeline with one lane per worker.
  reporter: [['list'], ['perfetto']],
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
