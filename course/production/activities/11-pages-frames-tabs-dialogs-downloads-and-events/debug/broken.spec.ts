import { test, expect } from '@playwright/test';

test('the invoice shows the order total', async ({ page }) => {
  await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  await page.goto('/orders/ord_022');

  await page.getByRole('link', { name: 'Open invoice' }).click();

  await expect(page).toHaveTitle('Invoice ORD-1022 · Orderly');
  await expect(page.getByTestId('invoice-total')).toHaveText('$258.00');
});
