import { test, expect } from '@playwright/test';

test('the sign-in page opens through baseURL', async ({ page }) => {
  // '/login' is joined to baseURL from the config.
  await page.goto('/login');
  await expect(page).toHaveURL('http://localhost:4100/login');
  await expect(
    page.getByRole('heading', { name: 'Sign in' }),
  ).toBeVisible();
});

test('the demo accounts are listed', async ({ page }) => {
  await page.goto('/login');
  await expect(
    page.getByRole('region', { name: 'Demo accounts' }),
  ).toContainText('admin@orderly.test');
});
