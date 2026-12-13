import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// PLANTED for this lecture: FLAKY_TOAST is the chance (0 to 1)
// that Orderly answers 6 s late, after the 5 s assertion has
// given up. Unset (the normal CI run) it is 0: never flaky.
const chance = Number(process.env.FLAKY_TOAST ?? 0);

test.beforeEach(async ({ page }) => {
  if (Math.random() < chance) {
    await page.addInitScript(() =>
      localStorage.setItem('orderly.delay', '6000'),
    );
  }
});

test('the new order toast', async ({ page, request }) => {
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
