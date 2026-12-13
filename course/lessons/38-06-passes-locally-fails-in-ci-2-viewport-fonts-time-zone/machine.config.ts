import { defineConfig, devices } from '@playwright/test';

// Two machines that look different: the "before" tests run on
// both. The small runner has a narrower window.
export default defineConfig({
  testDir: '.',
  testMatch: '**/*.red.ts',
  reporter: 'list',
  use: { baseURL: 'http://localhost:4100' },
  projects: [
    { name: 'laptop', use: { ...devices['Desktop Chrome'] } },
    {
      name: 'small-runner',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 800, height: 600 },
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
