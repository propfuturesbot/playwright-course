import { defineConfig, devices } from '@playwright/test';

// Printed by every process that loads this config.
console.log(`[pid ${process.pid}] config loaded`);

export default defineConfig({
  testDir: '.',
  globalSetup: './global-setup.ts',
  use: { baseURL: 'http://localhost:4100' },
  projects: [
    { name: 'setup', testMatch: /.*\.setup\.ts/ },
    {
      name: 'chromium',
      testMatch: /.*\.test\.ts/,
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
    },
    {
      name: 'firefox',
      testMatch: /.*\.test\.ts/,
      use: { ...devices['Desktop Firefox'] },
      dependencies: ['setup'],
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
    // Show Orderly's own log lines, so we see when it starts.
    stdout: 'pipe',
    reuseExistingServer: !process.env.CI,
  },
});
