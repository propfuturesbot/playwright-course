import { defineConfig, devices } from '@playwright/test';

const chrome = devices['Desktop Chrome'];
const slow = /slow-report\.spec\.ts/;

export default defineConfig({
  testDir: '.',
  reporter: 'list',
  projects: [
    {
      name: 'local',
      testIgnore: slow,
      retries: 0,
      use: { ...chrome, baseURL: 'http://localhost:4100' },
    },
    {
      // A stand-in for a staging server: the same Orderly,
      // reached through a second address.
      name: 'staging',
      testIgnore: slow,
      retries: 2,
      use: { ...chrome, baseURL: 'http://127.0.0.1:4100' },
    },
    {
      name: 'smoke',
      testMatch: /smoke\.spec\.ts/,
      use: { ...chrome, baseURL: 'http://localhost:4100' },
    },
    {
      // Not in a plain run; name it with --project to run it.
      name: 'slow',
      default: false,
      testMatch: slow,
      use: { ...chrome, baseURL: 'http://localhost:4100' },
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
