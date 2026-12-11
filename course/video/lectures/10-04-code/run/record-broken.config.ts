// Records the deliberate failure for for lecture 10-04, with Orderly started by webServer
// (same command, database and seed date as the course config), one worker, video, slowed down.
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: '../../../../lessons/10-04-negation-and-the-expect-await-x-isvisible-anti-pattern',
  testMatch: 'disappearing.spec.ts',
  grep: /toast/,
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
