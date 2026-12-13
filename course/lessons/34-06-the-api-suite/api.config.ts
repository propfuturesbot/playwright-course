import { defineConfig } from '@playwright/test';

// The API suite as its own project: npx playwright test
//   -c <this file> --project=api
export default defineConfig({
  testDir: '.',
  reporter: 'list',
  use: { baseURL: 'http://localhost:4100' },
  projects: [{ name: 'api', testMatch: /.*api\.spec\.ts/ }],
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
