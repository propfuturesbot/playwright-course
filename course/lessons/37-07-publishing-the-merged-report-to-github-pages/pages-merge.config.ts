import { defineConfig } from '@playwright/test';

// merge-reports writes the site that Pages publishes.
export default defineConfig({
  testDir: '../37-02-shard-and-how-balancing-works/suite',
  reporter: [
    ['html', { outputFolder: './playwright-report' }],
  ],
});
