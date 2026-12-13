import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';
import { placeOrder } from './place-order';

// BEFORE the fix. It assumes the order is saved the moment
// the confirm button is clicked.
test('the new order is saved', async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
  await placeOrder(page);

  const response = await page.request.get('/api/orders');
  const body = await response.json();
  expect(body.total).toBe(41);
});
