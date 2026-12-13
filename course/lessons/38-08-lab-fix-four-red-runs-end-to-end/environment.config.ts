import { defineConfig, devices } from '@playwright/test';

// Red run 3, environment: the health address is wrong, so the
// runner waits for an app that never answers there.
export default defineConfig({
  testDir: '.',
  testMatch: '**/*.spec.ts',
  reporter: 'list',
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
    url: 'http://localhost:4100/api/healthz',
    timeout: 15_000,
    reuseExistingServer: false,
  },
});
