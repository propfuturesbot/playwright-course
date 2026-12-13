import { defineConfig } from '@playwright/test';

// Azure Pipelines reads JUnit, not the HTML report, so this
// config writes both: JUnit for the Tests tab, HTML for people.
export default defineConfig({
  testDir: '.',
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['junit', { outputFile: 'test-results/e2e-junit-results.xml' }],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['list'],
  ],
  use: { baseURL: 'http://localhost:4100' },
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
