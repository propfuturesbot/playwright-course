import { test, expect } from '@playwright/test';
import { createWorkspace } from '../_shared/workspace';
import type { WorkspaceUsers } from '../_shared/workspace';
import { signIn } from '../_shared/sign-in';

// Every test names its row in test-plan.md.
const row = (n: number) => ({
  annotation: { type: 'plan', description: `row ${n}` },
});

let users: WorkspaceUsers;

test.beforeEach(async ({ request }) => {
  users = await createWorkspace(request);
});

test.afterEach(async ({}, testInfo) => {
  const [plan] = testInfo.annotations;
  console.log(`${plan.description}: ${testInfo.title}`);
});

test('a new order shows in the orders list', {
  tag: '@p1',
  ...row(1),
}, async ({ page, request }) => {
  const created = await request.post('/api/orders', {
    headers: { Authorization: `Bearer ${users.admin.token}` },
    data: {
      customerId: 'cus_002',
      lines: [{ productId: 'prd_001', quantity: 2 }],
    },
  });
  expect(created.status()).toBe(201);
  const { number } = await created.json();

  await signIn(page, users.admin);
  await page.goto('/orders');
  const orders = page.getByRole('table', { name: 'Orders' });
  await expect(orders.getByRole('row', { name: number }))
    .toBeVisible();
});

test('a viewer cannot create an order', {
  tag: '@p1',
  ...row(2),
}, async ({ request }) => {
  const response = await request.post('/api/orders', {
    headers: { Authorization: `Bearer ${users.viewer.token}` },
    data: {
      customerId: 'cus_002',
      lines: [{ productId: 'prd_001', quantity: 1 }],
    },
  });
  expect(response.status()).toBe(403);
});

test('an order with no lines is refused', {
  tag: '@p1',
  ...row(3),
}, async ({ request }) => {
  const response = await request.post('/api/orders', {
    headers: { Authorization: `Bearer ${users.admin.token}` },
    data: { customerId: 'cus_002', lines: [] },
  });
  expect(response.status()).toBe(422);
  const { error } = await response.json();
  expect(error.fields.lines).toBe('Add at least one line.');
});
