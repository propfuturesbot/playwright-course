import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

// The UI test: a person's view of the customers screen.
test('find a customer in the table', async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/customers');

  await page
    .getByRole('searchbox', { name: 'Search customers' })
    .fill('Avery Abbot');

  const table = page.getByRole('table', { name: 'Customers' });
  await expect(
    table.getByRole('link', { name: 'Avery Abbot' }),
  ).toBeVisible();
  // A header row plus the one match.
  await expect(table.getByRole('row')).toHaveCount(2);
});
