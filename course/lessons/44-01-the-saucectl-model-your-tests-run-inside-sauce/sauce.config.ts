import { defineConfig } from '@playwright/test';

// The Playwright config saucectl uploads with this folder.
// No webServer and no launchOptions: Sauce starts the browser,
// and launchOptions break its Chrome lookup.
export default defineConfig({
  testDir: '.',
  reporter: [['list'], ['junit', { outputFile: 'junit.xml' }]],
});
