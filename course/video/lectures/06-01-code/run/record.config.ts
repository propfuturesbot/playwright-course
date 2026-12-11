// Records the browser for lecture 6.1: the scaffolded example test, one worker, video of every page,
// slowed down so a viewer can follow each action.
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: '../../../../lessons/06-01-anatomy-of-a-test-test-expect-and-the-page-fixture',
  workers: 1,
  outputDir: './results',
  reporter: [['list']],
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
});
