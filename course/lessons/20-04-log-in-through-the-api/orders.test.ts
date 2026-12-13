import { test, expect } from '@playwright/test';

// Signed in by the API setup: no login page is ever shown.
test('opens the orders list signed in', async ({ page }) => {
  await page.goto('/orders');

  await expect(page).toHaveURL(/\/orders$/);
  await expect(
    page.getByRole('table', { name: 'Orders' }),
  ).toBeVisible();
});
