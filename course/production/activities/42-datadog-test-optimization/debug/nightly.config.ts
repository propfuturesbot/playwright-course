import { defineConfig } from '@playwright/test';

// Child runs only: one "night" of a nightly suite, written as a
// JSON report. The history test starts it once per night.
export default defineConfig({
  testDir: '.',
  testMatch: process.env.SUITE,
  reporter: 'json',
  outputDir: process.env.OUT_DIR,
  use: { baseURL: process.env.BASE_URL },
});
