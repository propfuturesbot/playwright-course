import { defineConfig, devices } from '@playwright/test';

// Every assertion in this run waits up to 10 seconds.
// Wide, so use it with care: it also hides slow pages.
export default defineConfig({
  testDir: '.',
  reporter: 'list',
  expect: { timeout: 10_000 },
  use: {
    baseURL: 'http://localhost:4100',
    ...devices['Desktop Chrome'],
  },
});
