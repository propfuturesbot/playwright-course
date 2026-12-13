import { test, expect } from '@playwright/test';

// Opt out: this file needs a signed-out browser.
test.use({ storageState: { cookies: [], origins: [] } });

test('the login page asks for credentials', async ({ page }) => {
  await page.goto('/dashboard');

  await expect(page).toHaveURL(/\/login\?next=%2Fdashboard$/);
  await expect(
    page.getByRole('heading', { name: 'Sign in' }),
  ).toBeVisible();
});
