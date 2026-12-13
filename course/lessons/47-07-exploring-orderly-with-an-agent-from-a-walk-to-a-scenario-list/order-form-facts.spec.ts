import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// Two facts the agent's scenarios rest on, checked first
// on the real app so the scenario list does not guess.
test('an empty order shows the error summary', async ({
  page,
  request,
}) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
  await page.goto('/orders/new');

  await page.getByRole('button', { name: 'Place order' }).click();

  const summary = page.getByRole('group', {
    name: 'Fix 2 fields before you go on',
  });
  await expect(summary).toBeVisible();
  await expect(summary.getByRole('link')).toHaveText([
    'Customer',
    'Product on line 1',
  ]);
});

test('a viewer may not create an order', async ({ request }) => {
  const users = await createWorkspace(request);

  const response = await request.post('/api/orders', {
    headers: { Authorization: `Bearer ${users.viewer.token}` },
    data: {
      customerId: 'cus_001',
      lines: [{ productId: 'prd_001', quantity: 1 }],
    },
  });

  expect(response.status()).toBe(403);
});
