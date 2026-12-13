import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

async function saveNewCustomer(page: Page, email: string) {
  await page.goto('/customers/new');
  await page.getByLabel('Name').fill('Noor Haddad');
  await page.getByLabel('Email').fill(email);
  await page.getByRole('button', { name: 'Save' }).click();
}

test('viewer can only read', async ({ page, request }) => {
  const { viewer } = await createWorkspace(request);
  await signIn(page, viewer);

  await page.goto('/dashboard');
  await page.getByRole('button', { name: 'Account' }).click();
  await expect(page.getByText('Role: viewer')).toBeVisible();

  await saveNewCustomer(page, 'noor.viewer@example.test');
  await expect(page.getByRole('alert')).toHaveText(
    'You do not have permission to do that.',
  );
});

test('manager can create, not delete', async ({
  page,
  request,
}) => {
  const { manager } = await createWorkspace(request);
  await signIn(page, manager);

  await saveNewCustomer(page, 'noor.manager@example.test');
  await expect(
    page.getByRole('status', { name: 'Notifications' }),
  ).toContainText('Customer saved');

  const deleted = await page.request.delete(
    '/api/customers/cus_060',
  );
  expect(deleted.status()).toBe(403);
});

test('admin can do everything', async ({ page, request }) => {
  const { admin } = await createWorkspace(request);
  await signIn(page, admin);

  await saveNewCustomer(page, 'noor.admin@example.test');
  await expect(
    page.getByRole('heading', { name: 'Noor Haddad' }),
  ).toBeVisible();
  const id = page.url().split('/').pop();

  const deleted = await page.request.delete(`/api/customers/${id}`);
  await expect(deleted).toBeOK();
});
