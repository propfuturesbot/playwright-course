import { defineConfig, devices } from '@playwright/test';
import { orderlyUrl } from './env';

// The only place that knows where Orderly runs.
export default defineConfig({
  testDir: '.',
  testMatch: 'newcomer.spec.ts',
  use: { baseURL: orderlyUrl() },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});
