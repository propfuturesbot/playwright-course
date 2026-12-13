import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  testMatch: ['**/*.spec.ts', '**/*.flaky.ts'],
  // Any failure: one retry. A crashed browser or worker: three.
  retries: [
    { count: 1 },
    {
      count: 3,
      condition:
        /Target crashed|worker process exited unexpectedly/,
    },
  ],
  // On CI a test that needed a retry fails the run.
  failOnFlakyTests: !!process.env.CI,
  reporter: [['html', { open: 'never' }], ['list']],
  use: {
    baseURL: 'http://localhost:4100',
    trace: 'on-first-retry',
    ...devices['Desktop Chrome'],
  },
  projects: [
    // Pull requests: the quarantined tests stay out of the gate.
    { name: 'gate', grepInvert: /@quarantine/ },
    // Nightly: everything, quarantine included.
    { name: 'nightly' },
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
