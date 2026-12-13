import { test, expect } from '@playwright/test';
import { createWorkspace } from '../_shared/workspace';
import type { WorkspaceUsers } from '../_shared/workspace';
import { signIn } from '../_shared/sign-in';

// The titles match "What the suite checks" in README.md.
let users: WorkspaceUsers;

test.beforeEach(async ({ request }) => {
  users = await createWorkspace(request);
});

test('customers: search finds a customer', async ({ page }) => {
  await signIn(page, users.admin);
  await page.goto('/customers');
  await page.getByLabel('Search customers').fill('Avery Abbot');
  const table = page.getByRole('table', { name: 'Customers' });
  await expect(table.getByRole('rowheader')).toHaveText([
    'Avery Abbot',
  ]);
});

test('products: the API lists all 24', async ({ request }) => {
  const response = await request.get('/api/products', {
    headers: { Authorization: `Bearer ${users.admin.token}` },
  });
  await expect(response).toBeOK();
  const body = await response.json();
  expect(body.items).toHaveLength(24);
});

test('roles: a viewer cannot delete a customer', async ({
  request,
}) => {
  const response = await request.delete('/api/customers/cus_030', {
    headers: { Authorization: `Bearer ${users.viewer.token}` },
  });
  expect(response.status()).toBe(403);
});
