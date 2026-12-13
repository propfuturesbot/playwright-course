import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  retries: 1,
  // Change this line, or pass --reporter, to see each one.
  reporter: process.env.CI ? 'dot' : 'list',
  use: { baseURL: 'http://localhost:4100' },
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
