import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  reporter: 'list',
  use: { baseURL: 'http://localhost:4100' },
  projects: [
    // Only the smoke slice: --project=smoke
    { name: 'smoke', grep: /@smoke/ },
    // Everything except the slow regression tests.
    { name: 'quick', grepInvert: /@regression/ },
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
