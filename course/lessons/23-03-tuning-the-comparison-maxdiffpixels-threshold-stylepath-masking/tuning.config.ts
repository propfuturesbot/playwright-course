import { defineConfig, devices } from '@playwright/test';

// The same options for every toHaveScreenshot in this folder.
export default defineConfig({
  testDir: '.',
  reporter: 'list',
  expect: {
    toHaveScreenshot: { threshold: 0.1, maxDiffPixels: 20 },
  },
  use: { baseURL: 'http://localhost:4100' },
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
