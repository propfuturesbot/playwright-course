import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  reporter: 'list',
  use: {
    // page.goto('/login') and request.get('/api/health')
    // are resolved against this.
    baseURL: 'http://localhost:4100',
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
    // Ready = this URL answers 2xx, 3xx, 400, 401, 402 or 403.
    url: 'http://localhost:4100/api/health',
    // A server already running is fine on a laptop, an error
    // on CI, where the run must start its own.
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
    stdout: 'pipe',
  },
});
