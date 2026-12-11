import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test('search for a customer', async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('http://localhost:4100/customers');

  await page.getByLabel('Search customers').fill('Calloway');

  const table = page.getByRole('table', { name: 'Customers' });
  await expect(
    table.getByRole('link', { name: 'Avery Calloway' }),
  ).toBeVisible();
});
