import { defineConfig, devices } from '@playwright/test';

const both = /order-saved\.(flaky|spec)\.ts/;

export default defineConfig({
  testDir: '.',
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:4100',
    trace: 'retain-on-failure',
    ...devices['Desktop Chrome'],
  },
  projects: [
    { name: 'as-is', testMatch: both },
    {
      // Widens the race: Orderly's delay switch in the page's
      // local storage makes every API call of the UI 2 s late.
      name: 'slow-api',
      testMatch: both,
      use: {
        storageState: {
          cookies: [],
          origins: [
            {
              origin: 'http://localhost:4100',
              localStorage: [
                { name: 'orderly.delay', value: '2000' },
              ],
            },
          ],
        },
      },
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
