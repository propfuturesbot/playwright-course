import { defineConfig, devices } from '@playwright/test';
import type { TestOptions } from './role-test';

// The same tests, once per role. Each project sets the option.
export default defineConfig<TestOptions>({
  testDir: '.',
  reporter: [['html', { open: 'never' }], ['list']],
  use: {
    ...devices['Desktop Chrome'],
    baseURL: 'http://localhost:4100',
  },
  projects: [
    { name: 'admin', use: { role: 'admin' } },
    { name: 'manager', use: { role: 'manager' } },
    { name: 'viewer', use: { role: 'viewer' } },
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
