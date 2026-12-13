import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

const fakeInvoice = '<h1>Invoice held for review</h1>';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/orders/ord_037');
});

test('page.route does not reach the new tab', async ({
  page,
  context,
}) => {
  await page.route('**/api/orders/*/invoice', async (route) => {
    await route.fulfill({
      contentType: 'text/html',
      body: fakeInvoice,
    });
  });

  const tabPromise = context.waitForEvent('page');
  await page.getByRole('link', { name: 'Open invoice' }).click();
  const tab = await tabPromise;

  // The real invoice: the new tab has its own routes.
  await expect(
    tab.getByRole('heading', { name: 'Invoice ORD-1037' }),
  ).toBeVisible();
});

test('context.route covers every page, popups too', async ({
  page,
  context,
}) => {
  await context.route('**/api/orders/*/invoice', async (route) => {
    await route.fulfill({
      contentType: 'text/html',
      body: fakeInvoice,
    });
  });

  const tabPromise = context.waitForEvent('page');
  await page.getByRole('link', { name: 'Open invoice' }).click();
  const tab = await tabPromise;

  await expect(
    tab.getByRole('heading', { name: 'Invoice held for review' }),
  ).toBeVisible();
});
