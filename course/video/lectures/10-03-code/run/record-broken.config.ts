// Records the deliberate failure (one-shot page.url() read) at real speed for for lecture 10-03, with Orderly started by webServer
// (same command, database and seed date as the course config), one worker, video, slowed down.
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: '../../../../lessons/10-03-page-assertions-and-tobeok',
  testMatch: 'page-assertions.spec.ts',
  grep: /lands on/,
  workers: 1,
  outputDir: './results-broken',
  reporter: [['list']],
  use: { baseURL: 'http://localhost:4100' },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        video: { mode: 'on', size: { width: 1280, height: 720 } },
        launchOptions: { slowMo: 0 }, // no slowMo: the race shows at real speed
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
