import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/orders/new');
});

test('the total follows the quantity', {
  annotation: {
    type: 'issue',
    description: 'https://tracker.example.test/ORD-482',
  },
}, async ({ page }) => {
  await page
    .getByRole('combobox', { name: 'Product' })
    .selectOption('Standing desk ($429.00)');
  await page.getByRole('button', { name: 'Increase' }).click();
  await expect(page.getByTestId('order-total')).toHaveText(
    '$858.00',
  );
});

test('a discount lowers the total', {
  annotation: [
    { type: 'issue', description: 'ORD-517' },
    { type: 'test case', description: 'TC-1093' },
    // A type that starts with _ is not shown in the report.
    { type: '_owner', description: 'checkout team' },
  ],
}, async ({ page, request }) => {
  // Recorded while the test runs: which build was tested.
  const health = await request.get('/api/health');
  const { version } = await health.json();
  test.info().annotations.push({
    type: 'orderly version',
    description: version,
  });

  await page
    .getByRole('combobox', { name: 'Product' })
    .selectOption('Task chair ($189.00)');
  await page.getByRole('slider', { name: 'Discount %' }).fill('10');
  await expect(page.getByTestId('order-total')).toHaveText(
    '$170.10',
  );
});
