import { test, expect } from '@playwright/test';

test.describe('customers table', () => {
  // Every test gets its own page, so every test signs in.
  test.beforeEach(async ({ page }) => {
    await page.request.post('/api/auth/login', {
      data: { email: 'admin@orderly.test', password: 'orderly123' },
    });
    await page.goto('/customers');
  });

  test('shows the first page', async ({ page }) => {
    await expect(
      page.getByText('Showing 1 to 10 of 60 customers'),
    ).toBeVisible();
  });

  test('search narrows the list', async ({ page }) => {
    await page.getByLabel('Search customers').fill('Avery');
    const table = page.getByRole('table', { name: 'Customers' });
    await expect(table.getByRole('rowheader')).toHaveCount(6);
  });
});
