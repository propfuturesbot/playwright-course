import { defineConfig } from '@playwright/test';

export default defineConfig({
  // Look only in this folder (relative to this config file).
  testDir: './tests',
  // Specs, plus setup files written as tests.
  testMatch: ['**/*.spec.ts', '**/*.setup.ts'],
  // Work in progress never runs.
  testIgnore: '**/wip/**',
  reporter: 'list',
  use: { baseURL: 'http://localhost:4100' },
  webServer: {
    command: 'npm start',
    cwd: '../../../app',
    env: {
      ORDERLY_DB: ':memory:',
      ORDERLY_SEED_DATE: '2026-01-15',
    },
    url: 'http://localhost:4100/api/health',
    reuseExistingServer: !process.env.CI,
  },
});
