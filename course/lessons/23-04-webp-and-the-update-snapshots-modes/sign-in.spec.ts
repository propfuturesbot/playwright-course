import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/login');
  await expect(
    page.getByRole('heading', { name: 'Sign in' }),
  ).toBeVisible();
  await page.mouse.move(-1, -1);
});

test('the sign-in page', async ({ page }) => {
  // The extension picks the format: this one is stored as WebP.
  await expect(page).toHaveScreenshot('sign-in.webp');
});

test('the demo accounts', async ({ page }) => {
  // No name: the config's type decides the format.
  await expect(
    page.getByRole('region', { name: 'Demo accounts' }),
  ).toHaveScreenshot();
});
