import { test, expect } from '@playwright/test';
import {
  PlaceOrderFlow,
  placeOrderByApi,
} from './flows/place-order-flow';
import { ApiClient } from './api/api-client';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';
import type { WorkspaceUsers } from '../_shared/workspace';

let users: WorkspaceUsers;

test.beforeEach(async ({ page, request }) => {
  users = await createWorkspace(request);
  await signIn(page, users.admin);
});

test('an order for a new customer, through the UI', async ({
  page,
}) => {
  const flow = new PlaceOrderFlow(page);

  const orderId = await flow.forNewCustomer(
    { name: 'Noor Haddad', email: 'noor.haddad@example.test' },
    'prd_001',
  );

  expect(orderId).toBe('ord_041');
  await expect(page.getByTestId('order-status')).toContainText(
    'Placed',
  );
});

test('the same state, through the API', async ({
  page,
  baseURL,
}) => {
  const api = await ApiClient.create(baseURL!, users.admin.token);
  const orderId = await placeOrderByApi(
    api,
    { name: 'Noor Haddad', email: 'noor.haddad@example.test' },
    'prd_001',
  );
  await api.dispose();

  await page.goto(`/orders/${orderId}`);
  await expect(
    page.getByRole('heading', { name: 'Order ORD-1041' }),
  ).toBeVisible();
  await expect(page.getByTestId('order-status')).toContainText(
    'Placed',
  );
});
