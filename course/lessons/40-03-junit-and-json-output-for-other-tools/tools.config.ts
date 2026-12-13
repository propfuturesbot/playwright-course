import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  retries: 1,
  reporter: [
    ['list'],
    // JUnit XML: the format CI systems and test tools import.
    ['junit', {
      outputFile: 'test-results/junit.xml',
      // "[chromium] title" instead of the same title twice.
      includeProjectInTestName: true,
    }],
    // JSON: everything, for your own scripts.
    ['json', { outputFile: 'test-results/results.json' }],
  ],
  use: { baseURL: 'http://localhost:4100' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    {
      name: 'chromium-hidpi',
      use: { ...devices['Desktop Chrome HiDPI'] },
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
