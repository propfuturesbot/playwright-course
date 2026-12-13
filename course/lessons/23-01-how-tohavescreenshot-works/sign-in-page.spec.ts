import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/login');
  await expect(
    page.getByRole('heading', { name: 'Sign in' }),
  ).toBeVisible();
  // Park the mouse off the page: no hover effects in the photo.
  await page.mouse.move(-1, -1);
});

test('the sign-in page looks the same', async ({ page }) => {
  await expect(page).toHaveScreenshot();
});

test('a named screenshot', async ({ page }) => {
  await expect(page).toHaveScreenshot('sign-in.png');
});

test('one part of the page', async ({ page }) => {
  const accounts = page.getByRole('region', {
    name: 'Demo accounts',
  });
  await expect(accounts).toHaveScreenshot('demo-accounts.png');
});
