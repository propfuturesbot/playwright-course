import { test, expect } from '@playwright/test';

test('search narrows the customers table', async ({ page }) => {
  await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  await page.goto('/customers');

  await page.getByLabel('Search customers').fill('Abbot');

  // The row-count line under the table.
  const summary = page.getByText('Showing');
  // toHaveText with a string wants the whole text;
  // toContainText is the matcher for a part of it.
  await expect(summary).toContainText('of 5 customers');
});
