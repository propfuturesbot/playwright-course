import { defineConfig } from '@playwright/test';

// Three reporters: the terminal, the JUnit file (the hand-off),
// and the upload at the edge, which may fail on its own.
export default defineConfig({
  testDir: '.',
  reporter: [
    ['list'],
    ['junit', { outputFile: 'test-results/junit.xml' }],
    ['./sync-reporter.ts'],
  ],
  use: { baseURL: 'http://localhost:4100' },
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
