import { defineConfig, devices } from '@playwright/test';

// Runs the section debugging sessions (course/production/activities/<section>/debug/).
// Each broken.spec.ts is meant to FAIL; its fixed.spec.ts must PASS.
//   ORDERLY_PORT=4251 npx playwright test -c course/production/activities 07-locators/debug/broken.spec.ts
// Orderly is started on ORDERLY_PORT (default 4100) with an in-memory database
// and stopped when the run ends, unless one is already running on that port.
const port = Number(process.env.ORDERLY_PORT ?? 4100);

export default defineConfig({
  testDir: '.',
  testMatch: '**/debug/**/*.spec.ts',
  fullyParallel: true,
  retries: 0,
  reporter: [['list']],
  outputDir: './test-results',
  use: {
    baseURL: `http://localhost:${port}`,
    trace: 'retain-on-failure',
    ...devices['Desktop Chrome'],
  },
  webServer: {
    command: 'npm start',
    cwd: '../../../app',
    env: {
      PORT: String(port),
      ORDERLY_DB: ':memory:',
      ORDERLY_SEED_DATE: '2026-01-15',
    },
    url: `http://localhost:${port}/api/health`,
    reuseExistingServer: true,
  },
});
