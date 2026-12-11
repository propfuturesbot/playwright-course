import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

test('search, then check the whole list at once', async ({
  page,
}) => {
  await page.goto('http://localhost:4100/customers');
  await page.getByLabel('Search customers').fill('Abbot');

  const table = page.getByRole('table', { name: 'Customers' });
  const names = table.getByRole('rowheader');
  await expect(names).toHaveText([
    'Avery Abbot',
    'Carmen Abbot',
    'Elliot Abbot',
    'Glenn Abbot',
    'Imani Abbot',
  ]);
});

test('after sorting, the second row is the point', async ({
  page,
}) => {
  await page.goto('http://localhost:4100/customers');
  const table = page.getByRole('table', { name: 'Customers' });

  await table.getByRole('button', { name: 'Created' }).click();
  await expect(
    table.getByRole('columnheader', { name: 'Created' }),
  ).toHaveAttribute('aria-sort', 'ascending');

  // "The second oldest customer" is the requirement itself.
  const names = table.getByRole('rowheader');
  await expect(names.nth(1)).toHaveText('Blake Birch');
});

test('chain filters, and loop when you must', async ({ page }) => {
  await page.goto('http://localhost:4100/customers?status=active');
  const table = page.getByRole('table', { name: 'Customers' });
  const rows = table.getByRole('row').filter({
    has: page.getByRole('rowheader'),
  });
  await expect(rows).toHaveCount(10);

  const goldInCanada = rows
    .filter({ hasText: 'Gold' })
    .filter({ hasText: 'Canada' });
  await expect(goldInCanada).toHaveCount(1);
  await expect(goldInCanada).toContainText('Blake Holloway');

  // all() does not wait, so the count above comes first.
  for (const row of await rows.all()) {
    await expect(
      row.getByRole('cell', { name: 'Active', exact: true }),
    ).toBeVisible();
  }
});

test('select one row, then open its menu', async ({ page }) => {
  await page.goto('http://localhost:4100/customers');
  const row = page
    .getByRole('row')
    .filter({ hasText: 'Avery Ellery' });

  await row.getByRole('checkbox').check();
  await expect(
    page.getByRole('region', { name: 'Bulk actions' }),
  ).toContainText('1 selected');

  await row.getByRole('button', { name: 'Actions for' }).click();
  await expect(
    page.getByRole('menuitem', { name: 'Edit' }),
  ).toBeVisible();
});
