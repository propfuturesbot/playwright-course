import { defineConfig } from '@playwright/test';

const app = {
  command: 'npm start',
  cwd: '../../../app',
  reuseExistingServer: !process.env.CI,
};

// Two servers: the run starts only when both are ready.
export default defineConfig({
  testDir: '.',
  testMatch: 'two-servers.spec.ts',
  reporter: 'list',
  webServer: [
    {
      ...app,
      name: 'Shop',
      env: { ORDERLY_DB: ':memory:' },
      url: 'http://localhost:4100/api/health',
    },
    {
      ...app,
      name: 'Back office copy',
      env: { ORDERLY_DB: ':memory:', PORT: '4101' },
      url: 'http://localhost:4101/api/health',
    },
  ],
});
