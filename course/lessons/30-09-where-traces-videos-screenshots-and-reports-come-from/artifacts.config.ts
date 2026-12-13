import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  testMatch: 'save-customer.spec.ts',
  // Workers write trace, video and screenshot here...
  outputDir: '../../../test-results',
  // ...and reporters turn the events into reports at the end.
  reporter: [
    ['list'],
    ['./artifact-reporter.ts'],
    ['html', {
      outputFolder: '../../../playwright-report',
      open: 'never',
    }],
  ],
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
