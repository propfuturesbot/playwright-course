import { defineConfig } from '@playwright/test';

// The smallest config: it runs the tests in this folder and
// starts nothing. If Orderly is not running, the test fails.
export default defineConfig({
  testDir: '.',
  reporter: 'list',
});
