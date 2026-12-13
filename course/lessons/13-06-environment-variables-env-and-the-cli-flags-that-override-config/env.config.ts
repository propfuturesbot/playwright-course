import { existsSync } from 'node:fs';
import path from 'node:path';
import { defineConfig } from '@playwright/test';

// Read .env next to this file, if there is one.
const envFile = path.join(__dirname, '.env');
if (existsSync(envFile)) process.loadEnvFile(envFile);

// The environment decides; the config holds the default.
const baseURL = process.env.ORDERLY_URL ?? 'http://localhost:4100';

export default defineConfig({
  testDir: '.',
  reporter: 'list',
  use: { baseURL },
  webServer: {
    command: 'npm start',
    cwd: '../../../app',
    env: {
      ORDERLY_DB: ':memory:',
      ORDERLY_SEED_DATE: '2026-01-15',
    },
    url: `${baseURL}/api/health`,
    reuseExistingServer: !process.env.CI,
  },
});
