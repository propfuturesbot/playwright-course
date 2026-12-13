import { defineConfig, devices } from '@playwright/test';

// The specs live in tests/ and import the framework through
// the @framework alias from this folder's tsconfig.json.
export default defineConfig({
  testDir: 'tests',
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: 'http://localhost:4100' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});
