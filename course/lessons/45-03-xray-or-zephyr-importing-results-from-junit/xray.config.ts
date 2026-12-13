import { defineConfig, devices } from '@playwright/test';

// The Xray reporter package (maintained by Xray staff) writes
// JUnit XML with annotations as properties; the built-in junit
// reporter no longer documents that. It is installed in the
// workflow, not in package.json.
export default defineConfig({
  testDir: '.',
  reporter: [
    ['list'],
    ['@xray-app/playwright-junit-reporter', {
      embedAnnotationsAsProperties: true,
      textContentAnnotations: ['test_description'],
      outputFile: 'test-results/xray-report.xml',
    }],
  ],
  use: { baseURL: 'http://localhost:4100' },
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
