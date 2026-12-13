import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

test('the customer export has not changed', async ({ page }) => {
  await page.goto('/customers');
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  const download = await downloadPromise;

  const csv = await readFile(await download.path(), 'utf8');
  expect(csv).toMatchSnapshot('customers.txt');
});

test('the dashboard: two facts, not a photocopy', async ({
  page,
}) => {
  await page.goto('/dashboard');
  await expect(
    page.getByRole('group', { name: 'Customers' }),
  ).toContainText('60');

  // The report answers after about three seconds.
  const total = page
    .getByRole('table', { name: 'Sales by category' })
    .getByRole('row', { name: /^Total/ });
  await expect(total).toContainText('$13,234.19', {
    timeout: 10_000,
  });
});
