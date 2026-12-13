import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// An agent's loop, done by hand: read the project, act, check.
test.beforeEach(async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
  await page.goto('/customers');
});

// Read: what the page says about itself, as text.
test('read: the customers table, as text', async ({ page }) => {
  const table = page.getByRole('table', { name: 'Customers' });
  const text = await table.ariaSnapshot();
  const rows = text.split('\n').filter((l) => l.includes('row "'));
  console.log(rows.slice(0, 3).join('\n'));

  // A plausible name from general knowledge matches nothing.
  const guess = page.getByRole('table', {
    name: 'Customer list',
  });
  console.log(`"Customer list": ${await guess.count()} tables`);
  await expect(guess).toHaveCount(0);
});

// Act and check: a test built only from what we read.
test('the customers table lists the seeded customers', async ({
  page,
}) => {
  const table = page.getByRole('table', { name: 'Customers' });

  await expect(
    table.getByRole('columnheader', { name: 'Name' }),
  ).toBeVisible();
  await expect(
    table.getByRole('row', { name: /Avery Abbot/ }),
  ).toBeVisible();
});
