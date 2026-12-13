import { test, expect } from '@playwright/test';

test('the customers table shows our patched answer', async ({ page }) => {
  await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });

  // Keep the real answer, but only its first customer, renamed.
  // The real URL has a query string: ?page=1&pageSize=10&...
  await page.route('**/api/customers?**', async (route) => {
    const response = await route.fetch();
    const json = await response.json();
    const first = { ...json.items[0], name: 'Patched Customer' };
    await route.fulfill({
      response,
      json: { ...json, items: [first], total: 1 },
    });
  });

  await page.goto('/customers');
  await expect(
    page.getByText('Showing 1 to 1 of 1 customers'),
  ).toBeVisible();
  await expect(
    page.getByRole('rowheader', { name: 'Patched Customer' }),
  ).toBeVisible();
});
