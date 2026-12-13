import { defineConfig } from '@playwright/test';

export default defineConfig({
  // Runner options: how the run behaves. Top level only.
  testDir: '.',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : '50%',
  // A stuck run is stopped after one hour.
  globalTimeout: 60 * 60 * 1000,
  reporter: [['list'], ['html', { open: 'never' }]],

  // use options: what every test gets.
  use: {
    baseURL: 'http://localhost:4100',
    trace: 'on-first-retry',
  },

  // Starts Orderly for the run (lecture 13.5).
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
