import { defineConfig, devices } from '@playwright/test';

// Retry rules: the largest count among the rules that match
// the failed attempt's error applies.
export default defineConfig({
  testDir: '.',
  reporter: 'list',
  workers: 1,
  retries: [
    // Any failure: one more attempt.
    { count: 1 },
    // The browser or the worker crashed: up to three.
    {
      count: 3,
      condition: /Target crashed|worker process exited/,
    },
    // The server is restarting, not our bug: up to three too.
    { count: 3, condition: /503 Service Unavailable/ },
  ],
  // Retries wait until every test has had its first attempt.
  retryStrategy: 'deferred',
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
