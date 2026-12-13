import { test, expect } from '@playwright/test';

test('the invoice shows the order total', async ({ page, context }) => {
  await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  await page.goto('/orders/ord_022');

  // The link opens a new tab. Start waiting for it before the
  // click (no await yet), then await it after the click.
  const invoicePromise = context.waitForEvent('page');
  await page.getByRole('link', { name: 'Open invoice' }).click();
  const invoice = await invoicePromise;

  await expect(invoice).toHaveTitle('Invoice ORD-1022 · Orderly');
  await expect(invoice.getByTestId('invoice-total')).toHaveText('$258.00');
});
