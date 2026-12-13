import { defineConfig, devices } from '@playwright/test';

// Tests that need the public internet carry this tag.
const external = /@external/;

export default defineConfig({
  testDir: '.',
  testMatch: [
    '**/tests/**/*.spec.ts',
    '**/course/lessons/**/*.spec.ts',
  ],
  testIgnore: [
    '**/app/**',
    // Lessons whose point is a failing run. Their recorded run uses
    // the lesson's own command (see notes.md); the main run skips them.
    '**/course/lessons/18-01-the-timeout-map/**',
    '**/course/lessons/18-05-retrystrategy-and-conditional-retry-rules/**',
    '**/course/lessons/24-02-your-first-scan-with-axe-core-playwright/**',
    // Component tests: they need the gallery's dev server, so they
    // run with the lesson's components.config.ts.
    '**/course/lessons/25-04-component-testing-with-the-stories-model/**',
  ],
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  // Stop a stuck run ourselves, so the report is still written.
  globalTimeout: 60 * 60 * 1000,
  reporter: [['html', { open: 'never' }], ['list']],
  // Left out of every project unless the project says otherwise.
  grepInvert: external,
  use: {
    baseURL: 'http://localhost:4100',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      default: false,
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      default: false,
      use: { ...devices['Desktop Safari'] },
    },
    {
      // Only the @external tests: --project=external
      name: 'external',
      default: false,
      grep: external,
      grepInvert: [],
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'npm start',
    cwd: 'app',
    env: {
      ORDERLY_DB: ':memory:',
      ORDERLY_SEED_DATE: '2026-01-15',
    },
    url: 'http://localhost:4100/api/health',
    reuseExistingServer: !process.env.CI,
  },
});
