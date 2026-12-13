import { defineConfig, devices } from '@playwright/test';

// The gallery page is served by Orderly's own Vite dev server.
const gallery =
  'http://localhost:5173/playwright/gallery/index.html';

export default defineConfig({
  testDir: '.',
  projects: [
    {
      name: 'components',
      use: {
        ...devices['Desktop Chrome'],
        // mount() opens baseURL, so baseURL is the gallery.
        baseURL: gallery,
        // The app's service worker must not answer for route().
        serviceWorkers: 'block',
        // One browser context per worker: much faster suites.
        reuseContext: true,
      },
    },
  ],
  webServer: {
    command: 'npm run dev',
    cwd: '../../../app/web',
    url: gallery,
    reuseExistingServer: !process.env.CI,
  },
});
