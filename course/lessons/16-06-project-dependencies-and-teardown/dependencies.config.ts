import { defineConfig, devices } from '@playwright/test';

// The tests end in .test.ts so the course's main config,
// which runs *.spec.ts, leaves this chain alone.
export default defineConfig({
  testDir: '.',
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: 'http://localhost:4100' },
  projects: [
    {
      name: 'setup',
      testMatch: /workspace\.setup\.ts/,
      teardown: 'teardown',
    },
    {
      name: 'teardown',
      testMatch: /workspace\.teardown\.ts/,
    },
    {
      name: 'chromium',
      testMatch: /.*\.test\.ts/,
      use: { ...devices['Desktop Chrome'] },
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
    reuseExistingServer: !process.env.CI,
  },
});
