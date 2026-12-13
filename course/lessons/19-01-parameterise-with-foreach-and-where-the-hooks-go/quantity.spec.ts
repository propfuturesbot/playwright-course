import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

// One row per invalid input. The name makes each title unique.
const invalidQuantities = [
  { name: 'zero', quantity: '0' },
  { name: 'more than 999', quantity: '1000' },
  { name: 'a fraction', quantity: '2.5' },
  { name: 'negative', quantity: '-3' },
  { name: 'empty', quantity: '' },
];

const message = 'Quantity must be a whole number from 1 to 999.';

// Outside the loop: registered once, runs once per test.
let hookRuns = 0;

test.beforeEach(async ({ page }) => {
  hookRuns += 1;
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/orders/new');
});

test.afterEach(() => {
  hookRuns = 0;
});

invalidQuantities.forEach(({ name, quantity }) => {
  test(`quantity ${name} is refused`, async ({ page }) => {
    expect(hookRuns).toBe(1);

    const field = page.getByRole('spinbutton', {
      name: 'Quantity',
    });
    await field.fill(quantity);
    await page.getByRole('button', { name: 'Place order' }).click();

    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await expect(field).toHaveAccessibleDescription(message);
  });
});
