import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test('filter the rows of the customers table', async ({
  page,
}) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('http://localhost:4100/customers');

  const table = page.getByRole('table', { name: 'Customers' });
  // Data rows have a row header (the name). The header row
  // has column headers only, so has: leaves it out.
  const rows = table.getByRole('row').filter({
    has: page.getByRole('rowheader'),
  });
  await expect(rows).toHaveCount(10);

  const avery = rows.filter({ hasText: 'Avery Abbot' });
  await expect(avery).toHaveCount(1);
  await expect(avery).toContainText('Bluefern Supply');

  const gold = rows.filter({ hasText: 'Gold' });
  await expect(gold).toHaveCount(2);

  const notStandard = rows.filter({ hasNotText: 'Standard' });
  await expect(notStandard).toHaveCount(2);

  const others = rows.filter({
    hasNot: page.getByRole('link', { name: 'Avery Abbot' }),
  });
  await expect(others).toHaveCount(9);
});

test('filter by visibility', async ({ page }) => {
  await page.goto('http://localhost:4100/playground/locators');

  // One copy is visible, one sits in a hidden container.
  const apply = page.getByText('Apply coupon', { exact: true });
  await expect(apply).toHaveCount(2);
  await expect(apply.filter({ visible: false })).toHaveCount(1);
});
