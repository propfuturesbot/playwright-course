import { defineConfig, devices } from '@playwright/test';

// After: the settings that make every machine look the same.
export default defineConfig({
  testDir: '.',
  testMatch: '**/*.spec.ts',
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4100',
    ...devices['Desktop Chrome'],
    // Set after the device, so they win over its values.
    viewport: { width: 1280, height: 720 },
    locale: 'en-US',
    // The browser's clock zone. The runner follows TZ instead.
    timezoneId: 'UTC',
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
