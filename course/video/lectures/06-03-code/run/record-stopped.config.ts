// Records the browser for lecture 6.3: the first Orderly test, with Orderly NOT running (no webServer)
// (same command, database and seed date as the course config), one worker, video, slowed down.
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: '../../../../lessons/06-03-the-same-test-idea-on-orderly',
  testMatch: 'customers.spec.ts',
  workers: 1,
  outputDir: './results-stopped',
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
