import { test as base, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import type { TestUser } from '../_shared/workspace';

type Shop = { name: string; admin: TestUser };

// Test fixtures in the first generic, worker fixtures second.
const test = base.extend<
  { customersPage: Page; log: void },
  { shop: Shop }
>({
  // Worker scope: one shop per worker, shared by its tests.
  shop: [async ({ playwright }, use, workerInfo) => {
    console.log('shop: setup (once per worker)');
    const api = await playwright.request.newContext({
      baseURL: 'http://localhost:4100',
    });
    const name = `Worker ${workerInfo.workerIndex} shop`;
    const created = await api.post('/api/test/workspaces', {
      data: { name },
    });
    const { users } = await created.json();
    await use({ name, admin: users.admin });
    console.log('shop: teardown (once per worker)');
    await api.delete('/api/test/workspace', {
      headers: { Authorization: `Bearer ${users.admin.token}` },
    });
    await api.dispose();
  }, { scope: 'worker' }],

  // Test scope: a fresh signed-in page for every test.
  customersPage: async ({ page, shop }, use) => {
    console.log('customersPage: setup');
    await signIn(page, shop.admin);
    await page.goto('/customers');
    await use(page);
    console.log('customersPage: teardown');
  },

  // Automatic: runs for every test, even if no test asks.
  log: [async ({}, use, testInfo) => {
    console.log(`log: start "${testInfo.title}"`);
    await use();
    console.log(`log: end "${testInfo.title}"`);
  }, { auto: true }],
});

test('the customers table opens', async ({ customersPage }) => {
  console.log('test: body');
  await expect(
    customersPage.getByRole('table', { name: 'Customers' }),
  ).toBeVisible();
});

test('the header names my shop', async ({
  customersPage,
  shop,
}) => {
  console.log('test: body');
  await expect(
    customersPage.getByTestId('workspace-name'),
  ).toHaveText(shop.name);
});
