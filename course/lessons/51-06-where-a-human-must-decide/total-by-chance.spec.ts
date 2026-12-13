import { test, expect, type Page } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

test.beforeEach(async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
});

async function placeOrder(page: Page, product: string) {
  await page.goto('/orders/new');
  const customer = page.getByRole('combobox', { name: 'Customer' });
  await customer.fill('Dana Birch');
  await page.getByRole('option', { name: 'Dana Birch' }).click();
  await page
    .getByRole('combobox', { name: 'Product' })
    .selectOption({ label: product });
  await page.getByRole('button', { name: 'Place order' }).click();
  await page
    .getByRole('dialog', { name: 'Place order?' })
    .getByRole('button', { name: 'Place order' })
    .click();
}

// The draft: green. Is the total its own order's?
test('places an order for a keyboard', async ({ page }) => {
  await placeOrder(page, 'Wireless keyboard ($59.00)');

  await page.goto('/orders');
  await expect(
    page.getByRole('table', { name: 'Orders' }),
  ).toContainText('$59.00');
});

// The reviewer's question: would it fail if nothing was placed?
test('the same check, with no order placed', async ({ page }) => {
  await page.goto('/orders');
  const table = page.getByRole('table', { name: 'Orders' });
  await expect(table).toContainText('$59.00');

  // Whose $59.00 is it? A seeded order's.
  const rows = table.getByRole('row').filter({ hasText: '$59.00' });
  for (const text of await rows.allInnerTexts()) {
    console.log(text.replace(/\s+/g, ' '));
  }
});

// Reviewed: find our own order by its number, then its total.
test('a placed order shows its own total', async ({ page }) => {
  await placeOrder(page, 'Wireless keyboard ($59.00)');
  const toast = page.getByRole('status', { name: 'Notifications' });
  await expect(toast).toContainText(/Order ORD-\d+ placed/);
  const number = (await toast.textContent())!.match(/ORD-\d+/)![0];
  console.log(`placed ${number}`);

  await page.goto('/orders');
  const row = page
    .getByRole('table', { name: 'Orders' })
    .getByRole('row')
    .filter({ hasText: number });
  await expect(row).toContainText('Dana Birch');
  await expect(row).toContainText('$59.00');
});
