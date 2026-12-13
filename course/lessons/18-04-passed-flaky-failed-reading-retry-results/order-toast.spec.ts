import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// Retries for this file only: one more attempt after a failure.
test.describe.configure({ retries: 1 });

test.beforeEach(async ({ page }, testInfo) => {
  if (testInfo.retry === 0) {
    // PLANTED for this lecture: on the first attempt every API
    // call of the page answers 6 seconds late, so the toast
    // comes after the 5-second assertion has given up.
    await page.addInitScript(() =>
      localStorage.setItem('orderly.delay', '6000'),
    );
  } else {
    // A retry runs in a new worker: start from a clean state.
    console.log(`Attempt ${testInfo.retry + 1}: no delay`);
  }
});

test('the order toast', async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);

  await page.goto('/orders/new');
  await page
    .getByRole('combobox', { name: 'Customer' })
    .fill('Avery Abbot');
  await page.getByRole('option', { name: 'Avery Abbot' }).click();
  await page
    .getByRole('combobox', { name: 'Product' })
    .selectOption({ label: 'Notebook A5 ($4.50)' });
  await page.getByRole('button', { name: 'Place order' }).click();
  await page
    .getByRole('dialog', { name: 'Place order?' })
    .getByRole('button', { name: 'Place order' })
    .click();

  await expect(
    page.getByRole('status', { name: 'Notifications' }),
  ).toHaveText('Order ORD-1041 placed');
});
