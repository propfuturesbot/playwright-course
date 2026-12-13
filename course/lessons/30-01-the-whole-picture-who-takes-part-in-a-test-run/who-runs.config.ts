import { defineConfig, devices } from '@playwright/test';

// Two workers, so each test gets its own process.
export default defineConfig({
  testDir: '.',
  testMatch: 'who-runs.spec.ts',
  globalSetup: './runner.ts',
  fullyParallel: true,
  workers: 2,
  use: { baseURL: 'http://localhost:4100' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});
