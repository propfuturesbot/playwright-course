import { test, expect } from '@playwright/test';

// The offline catalog (/offline/) has a service worker that
// fetches /api/store/products for the page. We want the page
// to show one made-up product instead of the real catalog.
test('the catalog shows the mocked product', async ({ page }) => {
  await page.route('**/api/store/products*', (route) =>
    route.fulfill({
      json: {
        items: [{ name: 'Test desk', category: 'Test', price: 100 }],
      },
    }),
  );
  await page.goto('/offline/');

  const catalog = page.getByRole('table', { name: 'Catalog' });
  await expect(catalog.getByRole('row')).toHaveCount(2);
  await expect(catalog).toContainText('Test desk');
});
