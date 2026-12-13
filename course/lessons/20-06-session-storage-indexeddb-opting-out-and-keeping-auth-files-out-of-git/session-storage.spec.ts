import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// The receipt lives in this tab's session storage.
async function buyANotebook(page: Page) {
  await page.goto('/shop/OFF-001');
  // The product's own button, not the related products' ones.
  await page
    .getByRole('region', { name: 'Notebook A5' })
    .getByRole('button', { name: 'Add to cart' })
    .click();
  await page.goto('/checkout');
  await page.getByLabel('Full name').fill('Ada Tester');
  await page
    .getByLabel('Email for the receipt')
    .fill('ada@example.test');
  await page.getByLabel('Street address').fill('1 Test Street');
  await page.getByLabel('City').fill('Northbridge');
  await page.getByLabel('Postcode').fill('12345');
  await page.getByLabel('Card number').fill('4242 4242 4242 4242');
  await page.getByLabel('Expiry (MM/YY)').fill('12/30');
  await page.getByLabel('Security code (CVC)').fill('123');
  await page.getByRole('button', { name: 'Pay $4.50' }).click();
  await page.waitForURL('**/order-confirmed/*');
}

test('session storage is saved and restored by hand', async ({
  page,
  browser,
}) => {
  // Signed in, the store sells from our own fresh workspace, so
  // the order and its customer never touch the shared demo data.
  const users = await createWorkspace(page.request);
  await signIn(page, users.admin);
  await buyANotebook(page);
  await expect(page.getByText('Paid $4.50')).toBeVisible();
  const receiptUrl = page.url();

  // storageState() has no session storage in it.
  const state = await page.context().storageState();
  expect(JSON.stringify(state)).not.toContain('orderly.lastOrder');

  // So save it ourselves...
  const sessionStorage = await page.evaluate(() =>
    JSON.stringify(window.sessionStorage),
  );

  // ...and put it back before any page script runs.
  const context = await browser.newContext();
  await context.addInitScript((storage) => {
    if (window.location.hostname === 'localhost') {
      const entries = Object.entries(JSON.parse(storage));
      for (const [key, value] of entries) {
        window.sessionStorage.setItem(key, String(value));
      }
    }
  }, sessionStorage);
  const restored = await context.newPage();
  await restored.goto(receiptUrl);
  await expect(restored.getByText('Paid $4.50')).toBeVisible();
  await context.close();

  // Without the init script, the receipt is gone.
  const fresh = await browser.newPage();
  await fresh.goto(receiptUrl);
  await expect(
    fresh.getByText('Your payment went through.'),
  ).toBeVisible();
  await expect(fresh.getByText('Paid $4.50')).toBeHidden();
  await fresh.close();
});
