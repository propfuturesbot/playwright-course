import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';
import { placeOrder } from './place-order';

// AFTER the fix: wait for what the user waits for, then ask.
test('the new order is saved', async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
  await placeOrder(page);

  await expect(
    page.getByRole('heading', { name: 'Order ORD-1041' }),
  ).toBeVisible();
  const response = await page.request.get('/api/orders');
  const body = await response.json();
  expect(body.total).toBe(41);
});
