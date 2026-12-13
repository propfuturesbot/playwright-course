import { defineConfig } from '@playwright/test';

// Unchanged from a local run: webServer starts Orderly here,
// and the tunnel (browserstackLocal in browserstack.yml) lets
// the remote browser open http://localhost:4100.
export default defineConfig({
  testDir: '.',
  reporter: [['list']],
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
