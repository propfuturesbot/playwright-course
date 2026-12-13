import { defineConfig, devices } from '@playwright/test';

// One suite, two builds of Orderly. Only configuration changes:
// the buggy project sends the header that selects the buggy build.
export default defineConfig({
  testDir: '.',
  retries: 0,
  // Next to this file, where the CI workflow uploads them from.
  outputDir: './test-results',
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: './playwright-report' }],
  ],
  use: {
    baseURL: 'http://localhost:4100',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'normal', use: { ...devices['Desktop Chrome'] } },
    {
      name: 'buggy',
      use: {
        ...devices['Desktop Chrome'],
        extraHTTPHeaders: { 'x-orderly-build': 'buggy' },
      },
    },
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
