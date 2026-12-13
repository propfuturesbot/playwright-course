import { defineConfig } from '@playwright/test';

// Run with: ORDERLY_PORT=4252 npx playwright test -c <this file>
const port = Number(process.env.ORDERLY_PORT ?? 4100);

export default defineConfig({
  testDir: '.',
  testMatch: 'broken.spec.ts',
  // "Every test uses this address, so it goes at the top."
  baseURL: `http://localhost:${port}`,
  reporter: 'list',
  use: {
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
