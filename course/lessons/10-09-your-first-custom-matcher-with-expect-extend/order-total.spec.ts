import { test, expect } from './amount-expect';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

test('the order shows its total', async ({ page }) => {
  await page.goto('http://localhost:4100/orders/ord_022');

  const total = page.getByTestId('order-total');
  await expect(total).toHaveAmount(25800);
  await expect(total).not.toHaveAmount(0);
});

test('a discount lowers the total', async ({ page }) => {
  await page.goto('http://localhost:4100/orders/ord_024');

  await expect(page.getByTestId('order-subtotal')).toHaveAmount(
    49725,
  );
  await expect(page.getByTestId('order-total')).toHaveAmount(
    44753,
  );
});
