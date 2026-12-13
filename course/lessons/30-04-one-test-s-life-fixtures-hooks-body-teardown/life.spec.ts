import { test, expect } from './fixtures';

test.beforeAll(async ({ workspace }) => {
  console.log(`beforeAll (admin: ${workspace.admin.email})`);
});

test.beforeEach(async () => {
  console.log('beforeEach');
});

test.afterEach(async () => {
  console.log('afterEach');
});

test.afterAll(async () => {
  console.log('afterAll');
});

test('the orders list is shown', async ({ ordersPage }) => {
  console.log('body: orders list');
  await expect(
    ordersPage.getByRole('table', { name: 'Orders' }),
  ).toBeVisible();
});

test('an order opens from the list', async ({ ordersPage }) => {
  console.log('body: open an order');
  await ordersPage.getByRole('link', { name: 'ORD-1040' }).click();
  await expect(
    ordersPage.getByRole('heading', { name: 'Order ORD-1040' }),
  ).toBeVisible();
});
