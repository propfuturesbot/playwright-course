import { defineConfig, devices } from '@playwright/test';

// The red "before" files, run the way the runner runs them.
export default defineConfig({
  testDir: '.',
  testMatch: '**/*.red.ts',
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4100',
    trace: 'retain-on-failure',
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
