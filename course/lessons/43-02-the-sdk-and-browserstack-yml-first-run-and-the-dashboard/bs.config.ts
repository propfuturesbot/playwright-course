import { defineConfig } from '@playwright/test';

// The config the SDK wraps. Nothing BrowserStack-specific is
// in here: browsers and platforms come from browserstack.yml.
export default defineConfig({
  testDir: '.',
  reporter: [['list']],
});
