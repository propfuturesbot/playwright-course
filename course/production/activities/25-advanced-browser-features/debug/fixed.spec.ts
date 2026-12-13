import { test, expect } from '@playwright/test';

// The offline catalog (/offline/) has a service worker that
// fetches /api/store/products for the page. We want the page
// to show one made-up product instead of the real catalog.
test('the catalog shows the mocked product', async ({
  page,
  context,
}) => {
  // Worker requests are seen on the context, not on the page.
  await context.route('**/api/store/products*', (route) => {
    if (!route.request().serviceWorker()) return route.continue();
    return route.fulfill({
      json: {
        items: [{ name: 'Test desk', category: 'Test', price: 100 }],
      },
    });
  });
  await page.goto('/offline/');

  const catalog = page.getByRole('table', { name: 'Catalog' });
  await expect(catalog.getByRole('row')).toHaveCount(2);
  await expect(catalog).toContainText('Test desk');
});
