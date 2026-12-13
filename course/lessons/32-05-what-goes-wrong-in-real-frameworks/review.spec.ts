import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';
import { CustomersPage } from './customers-page';

// Shared state: each test makes its own workspace, so no test
// borrows what another one left behind.
test.beforeEach(async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
});

// Composition, and the checks stay in the test.
test('search narrows the list to one page', async ({ page }) => {
  const customers = new CustomersPage(page);
  await customers.goto();
  await expect(customers.pagination.indicator).not.toHaveText(
    'Page 1 of 1',
  );

  await customers.filters.searchFor('Avery Abbot');

  await expect(customers.table.row('Avery Abbot')).toBeVisible();
  await expect(customers.pagination.indicator).toHaveText(
    'Page 1 of 1',
  );
});

// Wait for the state, not the clock: the courier arrives after
// 1 to 4 seconds, and the assertion retries until it does.
test('the courier arrives', async ({ page }) => {
  await page.goto('/playground/waiting');
  const box = page.getByRole('region', {
    name: 'Appears after 1 to 4 seconds',
  });
  await expect(box.getByText('The courier has arrived'))
    .toBeVisible();
});
