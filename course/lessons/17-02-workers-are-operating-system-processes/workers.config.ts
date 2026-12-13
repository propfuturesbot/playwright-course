import { defineConfig, devices } from '@playwright/test';

// Two workers, and single tests spread over both of them.
export default defineConfig({
  testDir: '.',
  reporter: 'list',
  workers: 2,
  fullyParallel: true,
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
