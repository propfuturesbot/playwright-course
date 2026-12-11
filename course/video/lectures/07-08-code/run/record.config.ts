// Records the browser for lecture 7.8: lists and tables, with Orderly started by webServer
// (same command, database and seed date as the course config), one worker, video, slowed down.
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: '../../../../lessons/07-08-lists-and-tables-the-orderly-customers-table',
  testMatch: 'customers-table.spec.ts',
  workers: 1,
  outputDir: './results',
  reporter: [['list']],
  use: { baseURL: 'http://localhost:4100' },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        video: { mode: 'on', size: { width: 1280, height: 720 } },
        launchOptions: { slowMo: 500 },
      },
    },
  ],
  webServer: {
    command: 'npm start',
    cwd: '../../../../../app',
    env: { ORDERLY_DB: ':memory:', ORDERLY_SEED_DATE: '2026-01-15' },
    url: 'http://localhost:4100/api/health',
    reuseExistingServer: false,
  },
});
