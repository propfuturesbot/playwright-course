import { defineConfig, devices } from '@playwright/test';

// The fallback without dd-trace: the same Orderly tests as
// 42.2, written to a JUnit file that datadog-ci uploads.
const tests =
  '../42-02-setup-dd-trace-in-agentless-mode-on-github-actions';

export default defineConfig({
  testDir: tests,
  retries: 0,
  reporter: [
    ['list'],
    ['junit', { outputFile: 'test-results/junit.xml' }],
  ],
  use: {
    baseURL: 'http://localhost:4100',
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
