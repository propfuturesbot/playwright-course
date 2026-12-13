import { defineConfig } from '@playwright/test';

// Used only by merge-reports: one HTML report, plus the github
// annotations once here instead of once per shard.
export default defineConfig({
  testDir: '../37-02-shard-and-how-balancing-works/suite',
  reporter: [
    ['html', { outputFolder: './playwright-report' }],
    ['github'],
  ],
});
