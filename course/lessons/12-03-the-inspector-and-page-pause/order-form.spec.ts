import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test('the order form adds up a line', async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('http://localhost:4100/orders/new');

  await page
    .getByRole('combobox', { name: 'Customer' })
    .fill('Avery');
  await page.getByRole('option', { name: 'Avery Abbot' }).click();

  await page
    .getByRole('combobox', { name: 'Product' })
    .selectOption('Standing desk ($429.00)');
  await page.getByRole('button', { name: 'Increase' }).click();

  await expect(
    page.getByRole('spinbutton', { name: 'Quantity' }),
  ).toHaveValue('2');
  await expect(page.getByTestId('order-total')).toHaveText(
    '$858.00',
  );
});
