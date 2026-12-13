import { defineConfig } from '@playwright/test';

// Run with: ORDERLY_PORT=4252 npx playwright test -c <this file>
const port = Number(process.env.ORDERLY_PORT ?? 4100);

export default defineConfig({
  testDir: '.',
  testMatch: 'fixed.spec.ts',
  reporter: 'list',
  use: {
    // A use option: every test's page and request get it.
    baseURL: `http://localhost:${port}`,
    trace: 'retain-on-failure',
  },
  // Starts Orderly for the run and stops it afterwards (lecture 13.5).
  webServer: {
    command: 'npm start',
    cwd: '../../../../../app',
    env: { PORT: String(port), ORDERLY_DB: ':memory:' },
    url: `http://localhost:${port}/api/health`,
    reuseExistingServer: !process.env.CI,
  },
});
