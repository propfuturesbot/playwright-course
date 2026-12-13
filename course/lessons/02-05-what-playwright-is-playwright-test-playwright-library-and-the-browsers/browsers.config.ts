import { defineConfig, devices } from '@playwright/test';

// Playwright Test: one suite, three browser projects.
// Orderly is already running on port 4100.
export default defineConfig({
  testDir: '.',
  reporter: 'list',
  use: { baseURL: 'http://localhost:4100' },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
});
