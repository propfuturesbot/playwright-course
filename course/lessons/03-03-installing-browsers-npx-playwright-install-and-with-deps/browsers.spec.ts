import { test, expect } from '@playwright/test';

// Each Playwright version pins its own browser builds.
// Playwright 1.66.0 runs Chromium 160.0.8195.19.
test('the pinned Chromium launches', async ({
  browser,
  browserName,
}) => {
  expect(browserName).toBe('chromium');
  expect(browser.version()).toBe('160.0.8195.19');
});

test('it can open Orderly', async ({ page }) => {
  await page.goto('/login');
  await expect(
    page.getByRole('heading', { name: 'Sign in' }),
  ).toBeVisible();
});
