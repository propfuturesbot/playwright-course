import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

// Task: test that sorting the customers table by name works.
// Restated: click Name, and the names come back in order.
test('sorting customers by name', async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/customers');
  const table = page.getByRole('table', { name: 'Customers' });

  // Step 1, the smallest pass: the header says it sorted.
  // Name is already the default, so one click flips it.
  await table.getByRole('button', { name: 'Name' }).click();
  await expect(
    table.getByRole('columnheader', { name: 'Name' }),
  ).toHaveAttribute('aria-sort', 'descending');

  // Step 2, improve: the rows the user sees are in order.
  const names = table.getByRole('rowheader');
  await expect.poll(async () => {
    const shown = await names.allInnerTexts();
    const sorted = [...shown].sort((a, b) => b.localeCompare(a));
    return shown.length > 1 && shown.join() === sorted.join();
  }).toBe(true);
  console.log(`first rows: ${(await names.allInnerTexts())
    .slice(0, 3)
    .join(', ')}`);
});
