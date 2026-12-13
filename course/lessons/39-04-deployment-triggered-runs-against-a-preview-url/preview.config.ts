import { defineConfig } from '@playwright/test';

// Set by the deployment workflow to the preview's address.
const previewUrl = process.env.PLAYWRIGHT_TEST_BASE_URL;

export default defineConfig({
  testDir: '.',
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
  ],
  use: {
    baseURL: previewUrl ?? 'http://localhost:4100',
  },
  // Testing a deployed copy: start nothing on this machine.
  webServer: previewUrl
    ? undefined
    : {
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
