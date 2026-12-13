import { test, expect } from '@playwright/test';

// Runs in Sauce's VM. Its browser reaches the Orderly on our
// runner only through the Sauce Connect tunnel. Browser-only on
// purpose: the page goes through the tunnel; the test runner's
// own `request` calls may not (see notes.md).
test('the sign-in page of Orderly', async ({ page }) => {
  await page.goto('/login');
  await expect(page).toHaveTitle('Sign in · Orderly');
  await expect(
    page.getByRole('heading', { name: 'Sign in', level: 1 }),
  ).toBeVisible();
});

test('a seeded user signs in', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('viewer@orderly.test');
  await page.getByLabel('Password').fill('orderly123');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});
