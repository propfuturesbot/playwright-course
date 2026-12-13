import { defineConfig, devices } from '@playwright/test';

// After every run the failures are listed in the last-run file,
// <outputDir>/.last-run.json. --last-failed reads that file.
export default defineConfig({
  testDir: '.',
  reporter: 'list',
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
