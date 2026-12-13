import { defineConfig, devices } from '@playwright/test';

// One worker, no retries: a retry would hide the failure.
export default defineConfig({
  testDir: '.',
  testMatch: 'order-placed.spec.ts',
  workers: 1,
  retries: 0,
  use: { baseURL: 'http://localhost:4100' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});
