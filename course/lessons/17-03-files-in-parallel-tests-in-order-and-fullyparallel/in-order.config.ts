import { defineConfig, devices } from '@playwright/test';

// Same tests, two projects: one keeps a file in one worker,
// the other spreads single tests over every worker.
export default defineConfig({
  testDir: '.',
  reporter: 'list',
  workers: 4,
  use: { baseURL: 'http://localhost:4100' },
  projects: [
    {
      name: 'in-order',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'fully-parallel',
      fullyParallel: true,
      use: { ...devices['Desktop Chrome'] },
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
