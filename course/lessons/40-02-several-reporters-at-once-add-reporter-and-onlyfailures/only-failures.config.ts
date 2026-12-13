import { defineConfig } from '@playwright/test';
import base from './reporters.config';

// The same run, but the HTML report keeps only unexpected,
// flaky and interrupted tests: a smaller report to upload.
export default defineConfig({
  ...base,
  reporter: [
    ['failures'],
    ['html', {
      open: 'never',
      onlyFailures: true,
      outputFolder: 'failures-report',
    }],
  ],
});
