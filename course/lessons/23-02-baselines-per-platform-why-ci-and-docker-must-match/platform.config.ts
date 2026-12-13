import { defineConfig, devices } from '@playwright/test';

// In the container, Orderly runs on the host machine.
const orderly = process.env.ORDERLY_URL ?? 'http://localhost:4100';

export default defineConfig({
  testDir: '.',
  reporter: 'list',
  // One folder of baselines; the file name says who made it.
  snapshotPathTemplate:
    '{testDir}/baselines/{arg}-{projectName}-{platform}{ext}',
  use: { baseURL: orderly },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: {
    command: 'npm start',
    cwd: '../../../app',
    env: {
      ORDERLY_DB: ':memory:',
      ORDERLY_SEED_DATE: '2026-01-15',
    },
    url: `${orderly}/api/health`,
    reuseExistingServer: true,
  },
});
