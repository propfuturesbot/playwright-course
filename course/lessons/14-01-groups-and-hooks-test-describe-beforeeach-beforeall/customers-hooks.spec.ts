import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';
import type { WorkspaceUsers } from '../_shared/workspace';

test.describe('customers table', () => {
  let users: WorkspaceUsers;

  // Once per worker: a fresh, seeded workspace.
  test.beforeAll(async ({ playwright }, workerInfo) => {
    console.log(`beforeAll in worker ${workerInfo.workerIndex}`);
    const api = await playwright.request.newContext({
      baseURL: 'http://localhost:4100',
    });
    users = await createWorkspace(api);
    await api.dispose();
  });

  // Before every test: signed in, on the customers page.
  test.beforeEach(async ({ page }, testInfo) => {
    console.log(`beforeEach: ${testInfo.title}`);
    await signIn(page, users.admin);
    await page.goto('/customers');
  });

  test.afterEach(async ({}, testInfo) => {
    console.log(`afterEach: ${testInfo.title}`);
  });

  // Once per worker, after its last test in this group.
  test.afterAll(async ({ playwright }) => {
    console.log('afterAll');
    const api = await playwright.request.newContext({
      baseURL: 'http://localhost:4100',
    });
    await api.delete('/api/test/workspace', {
      headers: { Authorization: `Bearer ${users.admin.token}` },
    });
    await api.dispose();
  });

  test('shows the first page', async ({ page }) => {
    await expect(
      page.getByText('Showing 1 to 10 of 60 customers'),
    ).toBeVisible();
  });

  test('search narrows the list', async ({ page }) => {
    await page
      .getByRole('searchbox', { name: 'Search customers' })
      .fill('Avery');
    const table = page.getByRole('table', { name: 'Customers' });
    await expect(table.getByRole('rowheader')).toHaveCount(6);
  });

  test('sorts by name, A to Z', async ({ page }) => {
    const table = page.getByRole('table', { name: 'Customers' });
    await expect(table.getByRole('rowheader').first()).toHaveText(
      'Avery Abbot',
    );
  });
});
