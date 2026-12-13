import { defineConfig } from '@playwright/test';

// Runs only the nightly suite, against an Orderly already up.
export default defineConfig({
  testDir: '.',
  testMatch: 'nightly-suite.ts',
  reporter: 'json',
  use: { baseURL: process.env.BASE_URL },
});
