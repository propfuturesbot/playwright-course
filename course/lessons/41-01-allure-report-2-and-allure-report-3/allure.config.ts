import { defineConfig } from '@playwright/test';
import path from 'node:path';

// Part one of every Allure setup: the reporter in the run.
// It writes result files; it does not build a report.
export default defineConfig({
  testDir: '.',
  reporter: [
    ['line'],
    [
      'allure-playwright',
      { resultsDir: path.join(__dirname, 'allure-results') },
    ],
  ],
});
