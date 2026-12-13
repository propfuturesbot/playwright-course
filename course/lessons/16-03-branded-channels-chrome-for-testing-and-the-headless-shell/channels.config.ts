import { defineConfig, devices } from '@playwright/test';

// The same Chromium tests on two different binaries.
export default defineConfig({
  testDir: '.',
  workers: 1,
  reporter: 'list',
  use: { baseURL: 'http://localhost:4100' },
  projects: [
    {
      // Default headless: the lightweight headless shell.
      name: 'shell',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      // channel 'chromium' opts in to the new headless mode,
      // which runs the full Chrome for Testing build.
      name: 'new-headless',
      use: { ...devices['Desktop Chrome'], channel: 'chromium' },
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
