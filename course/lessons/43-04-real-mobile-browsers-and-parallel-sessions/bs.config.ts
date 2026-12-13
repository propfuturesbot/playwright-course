import { defineConfig } from '@playwright/test';

// bs-local.com is BrowserStack's name for "localhost on the
// machine running BrowserStack Local"; real devices cannot use
// localhost itself. Locally it resolves to 127.0.0.1 too.
const host = process.env.ORDERLY_HOST ?? 'bs-local.com';

export default defineConfig({
  testDir: '.',
  reporter: [['list']],
  use: { baseURL: `http://${host}:4100` },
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
