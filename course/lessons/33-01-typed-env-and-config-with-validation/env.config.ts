import { defineConfig } from '@playwright/test';
import { env } from './env';

// The config reads the checked object, never process.env.
export default defineConfig({
  testDir: '.',
  testMatch: 'me.check.ts',
  use: {
    baseURL: env.baseURL,
    extraHTTPHeaders: { Authorization: `Bearer ${env.apiToken}` },
  },
});
