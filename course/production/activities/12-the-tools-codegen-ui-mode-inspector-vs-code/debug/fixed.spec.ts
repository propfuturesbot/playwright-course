import { test, expect } from '@playwright/test';

// A codegen draft, cleaned up, plus one step added by hand:
// "check that the quantity cannot go below 1".
test('the quantity cannot go below 1', async ({ page }) => {
  await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  await page.goto('/orders/new');

  await page
    .getByRole('combobox', { name: 'Product' })
    .selectOption('Standing desk ($429.00)');
  // A user cannot press a disabled button, so the test asserts
  // that it is disabled instead of clicking it.
  await expect(
    page.getByRole('button', { name: 'Decrease' }),
  ).toBeDisabled();

  await expect(
    page.getByRole('spinbutton', { name: 'Quantity' }),
  ).toHaveValue('1');
  await expect(page.getByTestId('order-total')).toHaveText('$429.00');
});
