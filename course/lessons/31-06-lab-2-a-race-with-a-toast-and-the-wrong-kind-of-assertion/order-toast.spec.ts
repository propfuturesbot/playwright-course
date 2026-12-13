import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

test('place an order, then mark it paid', async ({
  page,
  request,
}) => {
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

  // The toast lives for 4 seconds. Check it right after the
  // click that shows it, with an assertion that retries.
  const toasts = page.getByRole('status', {
    name: 'Notifications',
  });
  await expect(toasts).toContainText('Order ORD-1041 placed');
  await expect(page.getByText('Status: Placed')).toBeVisible();

  // A slow next step: every API call now takes 4.5 seconds.
  await page.evaluate(() =>
    localStorage.setItem('orderly.delay', '4500'),
  );
  await page.getByRole('button', { name: 'Mark paid' }).click();
  await expect(page.getByText('Status: Paid')).toBeVisible({
    timeout: 10_000,
  });
});
