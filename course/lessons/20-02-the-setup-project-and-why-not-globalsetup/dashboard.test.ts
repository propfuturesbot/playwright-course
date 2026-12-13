import { test, expect } from '@playwright/test';

// No login here: the context starts with the saved state.
test('starts on the dashboard, signed in', async ({ page }) => {
  await page.goto('/dashboard');

  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});

test('opens the customers list', async ({ page }) => {
  await page.goto('/customers');

  await expect(
    page.getByRole('heading', { name: 'Customers' }),
  ).toBeVisible();
});
