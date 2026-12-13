import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  testMatch: 'health.spec.ts',
  reporter: 'list',
  use: { baseURL: 'http://localhost:4100' },
  webServer: {
    name: 'Orderly',
    command: 'npm start',
    cwd: '../../../app',
    env: {
      ORDERLY_DB: ':memory:',
      ORDERLY_SEED_DATE: '2026-01-15',
    },
    // Ready when this answers 2xx, 3xx, 400, 401, 402 or 403,
    url: 'http://localhost:4100/api/health',
    // ...or when this log line appears, whichever comes first.
    // The named group becomes an environment variable.
    wait: { stdout: /Orderly is running at (?<orderly_url>\S+)/ },
    stdout: 'pipe',
    // Locally, use an Orderly that is already running.
    reuseExistingServer: !process.env.CI,
    // Ask Orderly to stop, instead of killing it.
    gracefulShutdown: { signal: 'SIGTERM', timeout: 500 },
  },
});
