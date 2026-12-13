import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  testMatch: 'scopes.spec.ts',
  reporter: 'list',
  workers: 1,
  // Global: every project starts from this.
  use: {
    baseURL: 'http://localhost:4100',
    locale: 'en-US',
  },
  projects: [
    // No use of its own: it keeps the global en-US.
    { name: 'english' },
    // A project's use wins over the global one.
    { name: 'german', use: { locale: 'de-DE' } },
  ],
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
