import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  testMatch: 'flaky-orders.spec.ts',
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4100',
    // Short form: trace: 'retain-on-failure'.
    // Object form: the same mode, and what to record.
    trace: {
      mode: 'retain-on-failure',
      snapshots: true,
      screenshots: true,
    },
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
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
