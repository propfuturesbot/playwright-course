import path from 'node:path';
import { defineConfig, devices } from '@playwright/test';

const authFile = path.join(
  __dirname,
  '../../../playwright/.auth/user.json',
);

export default defineConfig({
  testDir: '.',
  use: { baseURL: 'http://localhost:4100' },
  projects: [
    // A normal test: report entry, trace, fixtures, options.
    { name: 'setup', testMatch: /.*\.setup\.ts/ },
    {
      name: 'chromium',
      testMatch: /.*\.test\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        storageState: authFile,
      },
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
