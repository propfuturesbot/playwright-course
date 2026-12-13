import { defineConfig } from '@playwright/test';

// The section's Orderly suite lives in lecture 37.2.
export default defineConfig({
  testDir: '../37-02-shard-and-how-balancing-works/suite',
  outputDir: './test-results',
  // Single tests, not whole files, go to workers and to shards.
  fullyParallel: true,
  // Workers: processes on THIS machine. One on CI, as
  // the docs advise; WORKERS overrides it so we can compare.
  workers: process.env.WORKERS
    ? Number(process.env.WORKERS)
    : process.env.CI ? 1 : undefined,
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
