import { test, expect } from '@playwright/test';

// The preview UI test from lecture 1.2, as a teammate rewrote it.
test('find a customer in the table', async ({ page }) => {
  // Sign in through the API: page.request shares its cookies.
  await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  await page.goto('/customers');

  await page
    .getByRole('searchbox', { name: 'Search customers' })
    .fill('Avery Abbot');

  const table = page.getByRole('table', { name: 'Customers' });
  await expect(
    table.getByRole('link', { name: 'Avery Abbot' }),
  ).toBeVisible();
  // Only one customer matches the search.
  await expect(table.getByRole('row')).toHaveCount(1);
});
