import { defineConfig } from '@playwright/test';

// Default mode: shards get whole files.
export default defineConfig({
  testDir: './suite',
  outputDir: './test-results',
  reporter: 'list',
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
