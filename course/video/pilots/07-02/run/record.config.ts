// Records the browser for the 7.2 pilot film. Same browser, base URL
// and test file as the course config, plus a video of every page,
// slowed down so a viewer can follow each action.
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: '../../../../lessons/07-02-getbyrole-first-and-why',
  workers: 1,
  outputDir: './results',
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4100',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        video: {
          mode: 'on',
          size: { width: 1280, height: 720 },
        },
        launchOptions: { slowMo: 500 },
      },
    },
  ],
});
