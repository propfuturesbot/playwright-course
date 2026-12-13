import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// The suite of the night run. On the normal build all of it passes.
test('an order total counts every unit', async ({ request }) => {
  const users = await createWorkspace(request);
  const response = await request.post('/api/orders', {
    headers: { Authorization: `Bearer ${users.manager.token}` },
    data: {
      customerId: 'cus_001',
      lines: [{ productId: 'prd_001', quantity: 3 }],
    },
  });
  expect(response.status()).toBe(201);
  expect((await response.json()).total).toBe(1350);
});

test('a viewer cannot delete a customer', async ({ request }) => {
  const users = await createWorkspace(request);
  const created = await request.post('/api/customers', {
    headers: { Authorization: `Bearer ${users.manager.token}` },
    data: { name: 'Lena Ortiz', email: 'lena.ortiz@example.test' },
  });
  const { id } = await created.json();

  const response = await request.delete(`/api/customers/${id}`, {
    headers: { Authorization: `Bearer ${users.viewer.token}` },
  });
  expect(response.status()).toBe(403);
});

test('the orders page lists orders', async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
  await page.goto('/orders');
  await expect(
    page.getByRole('table', { name: 'Orders' }).getByRole('row'),
  ).not.toHaveCount(0);
});

// Stale on purpose (TRIAGE_DEMO=1 in the night run only): written
// when the toast still said "Customer created".
test('saving a customer confirms it', async ({ page, request }) => {
  test.skip(!process.env.TRIAGE_DEMO, 'the stale test of the demo');
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
  await page.goto('/customers/new');
  await page.getByLabel('Name').fill('Rui Tanaka');
  await page.getByLabel('Email').fill('rui.tanaka@example.test');
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(
    page.getByRole('status', { name: 'Notifications' }),
  ).toContainText('Customer created');
});
