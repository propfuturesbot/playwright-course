import { defineConfig, devices } from '@playwright/test';

// Section 34 as three suites. Smoke: --grep @smoke.
// Regression: no filter, every project.
export default defineConfig({
  testDir: '..',
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:4100',
    ...devices['Desktop Chrome'],
  },
  projects: [
    {
      // UI, API and hybrid tests of lectures 34.1 to 34.7.
      name: 'functional',
      testMatch: /34-0[1-7]-.*\.spec\.ts$/,
    },
    {
      // Pixels depend on the machine: run where the baselines
      // were made.
      name: 'visual',
      testMatch: /visual\.test\.ts$/,
      expect: { toHaveScreenshot: { maxDiffPixels: 50 } },
    },
    {
      name: 'accessibility',
      testMatch: /a11y\.test\.ts$/,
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
