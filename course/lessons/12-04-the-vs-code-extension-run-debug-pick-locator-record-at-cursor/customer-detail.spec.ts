import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

test('open a customer from the table', async ({ page }) => {
  await page.goto('http://localhost:4100/customers');

  const table = page.getByRole('table', { name: 'Customers' });
  await table.getByRole('link', { name: 'Avery Abbot' }).click();

  await expect(
    page.getByRole('heading', { name: 'Avery Abbot' }),
  ).toBeVisible();
  // Record at cursor: put the cursor on the empty line below.

});

test('the customer tabs', async ({ page }) => {
  await page.goto('http://localhost:4100/customers/cus_001');

  await page.getByRole('tab', { name: 'Files' }).click();
  await expect(
    page.getByRole('tab', { name: 'Files' }),
  ).toHaveAttribute('aria-selected', 'true');
});
