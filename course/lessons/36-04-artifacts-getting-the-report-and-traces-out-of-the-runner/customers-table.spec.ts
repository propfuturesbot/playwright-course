import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test('the customers table shows its first page', async ({
  page,
}) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/customers');

  const table = page.getByRole('table', { name: 'Customers' });
  await expect(table.getByRole('rowheader')).toHaveCount(10);
  await expect(
    page.getByText('Showing 1 to 10 of 60 customers'),
  ).toBeVisible();
});
