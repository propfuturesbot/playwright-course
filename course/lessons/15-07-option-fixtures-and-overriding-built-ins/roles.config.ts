import { defineConfig } from '@playwright/test';
import type { RoleOptions } from './fixtures';

// The generic makes defaultRole a known, typed use option.
export default defineConfig<RoleOptions>({
  testDir: '.',
  reporter: 'list',
  use: { baseURL: 'http://localhost:4100' },
  projects: [
    { name: 'as admin', use: { defaultRole: 'admin' } },
    { name: 'as viewer', use: { defaultRole: 'viewer' } },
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
