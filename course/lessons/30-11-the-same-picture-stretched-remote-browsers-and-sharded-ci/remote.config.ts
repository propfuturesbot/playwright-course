import { defineConfig, devices } from '@playwright/test';

// The browser runs in the Playwright container; the runner,
// the workers and Orderly stay on this machine.
const wsEndpoint =
  process.env.REMOTE_WS_ENDPOINT ?? 'ws://127.0.0.1:3000/';

export default defineConfig({
  testDir: '.',
  testMatch: '*.spec.ts',
  outputDir: '../../../test-results/remote',
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4100',
    connectOptions: {
      wsEndpoint,
      // Let the remote browser reach Orderly on our localhost.
      exposeNetwork: '<loopback>',
    },
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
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
