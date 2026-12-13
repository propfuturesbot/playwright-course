import { defineConfig, devices } from '@playwright/test';

// Four red tests, one per bucket. Orderly is already on 4100.
// .red.ts: kept out of the course's normal run on purpose.
export default defineConfig({
  testDir: '.',
  testMatch: '*.red.ts',
  workers: 1,
  retries: 0,
  use: { baseURL: 'http://localhost:4100' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});
