import { test, expect, type Page } from '@playwright/test';

// Service workers are only supported on Chromium-based browsers.

// Waits until the page's service worker is active and in control.
async function waitForControl(page: Page) {
  await page.evaluate(async () => {
    const registration =
      await navigator.serviceWorker.getRegistration();
    const ready = registration?.active?.state === 'activated';
    if (ready && navigator.serviceWorker.controller) return;
    await new Promise((resolve) => {
      navigator.serviceWorker.addEventListener(
        'controllerchange',
        resolve,
      );
    });
  });
}

test('the catalog still loads offline', async ({
  page,
  context,
}) => {
  const registered = context.waitForEvent('serviceworker');
  await page.goto('/offline/');
  const worker = await registered;
  expect(worker.url()).toContain('/offline/sw.js');
  await waitForControl(page);

  await expect(
    page.getByText('Catalog loaded from the network.'),
  ).toBeVisible();

  await context.setOffline(true);
  await page.reload();

  await expect(
    page.getByText('You are offline. Showing the saved catalog.'),
  ).toBeVisible();
  const catalog = page.getByRole('table', { name: 'Catalog' });
  await expect(catalog.getByRole('row')).toHaveCount(9);
});

test('page requests and worker requests', async ({
  page,
  context,
}) => {
  await page.goto('/offline/');
  await waitForControl(page);

  const owners: string[] = [];
  context.on('request', (request) => {
    if (!request.url().includes('/api/store/products')) return;
    owners.push(request.serviceWorker() ? 'worker' : 'page');
  });
  const response = page.waitForResponse('**/api/store/products*');
  await page.reload();

  expect((await response).fromServiceWorker()).toBe(true);
  await expect.poll(() => owners.sort()).toEqual([
    'page',
    'worker',
  ]);
});

test('mock only what the worker fetches', async ({
  page,
  context,
}) => {
  await context.route('**/api/store/products*', (route) => {
    if (!route.request().serviceWorker()) return route.continue();
    return route.fulfill({
      json: {
        items: [
          { name: 'Test desk', category: 'Test', price: 100 },
        ],
      },
    });
  });
  // The page fetches its catalog once the worker controls it.
  await page.goto('/offline/');

  const catalog = page.getByRole('table', { name: 'Catalog' });
  await expect(catalog.getByRole('row')).toHaveCount(2);
  await expect(catalog).toContainText('Test desk');
});
