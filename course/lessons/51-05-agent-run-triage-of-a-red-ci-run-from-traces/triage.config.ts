import { defineConfig, devices } from '@playwright/test';

// The night run that 51.5 triages: the suite against Orderly's
// buggy build, with a trace for every test so failures can be read.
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
    trace: 'on',
  },
  projects: [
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
