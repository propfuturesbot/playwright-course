import { defineConfig, devices } from '@playwright/test';

// Two projects put every case ID into the XML twice.
// includeProjectInTestName makes the two entries tell apart:
// "[chromium] [C49] ...", "[firefox] [C49] ...". trcli still
// finds [C49] (it skips "[chromium]": not C plus digits).
export default defineConfig({
  testDir: '.',
  reporter: [
    ['list'],
    ['junit', {
      outputFile: 'test-results/junit.xml',
      includeProjectInTestName: true,
    }],
  ],
  use: { baseURL: 'http://localhost:4100' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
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
