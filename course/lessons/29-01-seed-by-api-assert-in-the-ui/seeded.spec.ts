import { test, expect } from './seed-fixtures';

test('the seeded customer is in the table', async ({
  page,
  seeded,
}) => {
  await page.goto('/customers');
  await page
    .getByRole('searchbox', { name: 'Search customers' })
    .fill(seeded.customer.name);

  const row = page.getByRole('row', { name: seeded.customer.name });
  await expect(row).toBeVisible();
  await expect(row).toContainText(seeded.customer.email);
  await expect(page.getByText('Showing 1 to 1 of 1')).toBeVisible();
});

test('the seeded order is in the orders list', async ({
  page,
  seeded,
}) => {
  await page.goto('/orders');

  const row = page.getByRole('row', { name: seeded.order.number });
  await expect(row).toContainText(seeded.customer.name);
  await expect(row).toContainText('Placed');
});
