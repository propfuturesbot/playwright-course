import { defineConfig, devices } from '@playwright/test';

// The CI settings of the repository's playwright.config.ts, run
// against Orderly's buggy build (the same app with planted
// defects), so this preview has a real red run to look at.
export default defineConfig({
  testDir: '.',
  // On CI a failed test is tried again, up to two more times.
  retries: process.env.CI ? 2 : 0,
  // Next to this file, where the workflow uploads them from.
  outputDir: './test-results',
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
  ],
  use: {
    baseURL: 'http://localhost:4100',
    // No trace on the first try; a full trace on the first retry.
    trace: 'on-first-retry',
    extraHTTPHeaders: { 'x-orderly-build': 'buggy' },
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
  // Playwright starts Orderly itself before the tests.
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
