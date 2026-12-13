import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

test.beforeEach(async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
});

test('the customers table shows customers', async ({ page }) => {
  await page.goto('/customers');
  const table = page.getByRole('table', { name: 'Customers' });
  await expect(
    table.getByRole('rowheader', { name: 'Avery Abbot' }),
  ).toBeVisible();
});

// The fault switch on purpose: what the page does on a 500.
test('a failed API call is shown, not hidden', async ({
  page,
}) => {
  await page.goto('/customers');
  await page.evaluate(() =>
    localStorage.setItem('orderly.fail', '500'),
  );
  const answer = page.waitForResponse('**/api/customers?*');
  await page.reload();
  expect((await answer).status()).toBe(500);
  await expect(page.getByRole('alert')).toContainText(
    'Customers failed to load',
  );

  // Switch off the fault, and the page recovers.
  await page.evaluate(() =>
    localStorage.removeItem('orderly.fail'),
  );
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(
    page.getByRole('rowheader', { name: 'Avery Abbot' }),
  ).toBeVisible();
});
