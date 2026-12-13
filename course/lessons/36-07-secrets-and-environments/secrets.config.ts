import { defineConfig, devices } from '@playwright/test';

// On CI the hosted copy's address comes from the workflow.
// Without it, the run starts a local Orderly instead.
const hosted = process.env.ORDERLY_URL;

export default defineConfig({
  testDir: '.',
  reporter: 'list',
  use: { baseURL: hosted || 'http://localhost:4100' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: hosted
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
