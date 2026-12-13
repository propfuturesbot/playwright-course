import { test, expect } from './expect';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

test('a bad email is a validation error', async ({ request }) => {
  const { admin } = await createWorkspace(request);
  const headers = { Authorization: `Bearer ${admin.token}` };

  const bad = await request.post('/api/customers', {
    headers,
    data: { name: 'Mina Ortiz', email: 'not-an-email' },
  });
  await expect(bad).toBeValidationError('email');

  const good = await request.post('/api/customers', {
    headers,
    data: { name: 'Mina Ortiz', email: 'mina.ortiz@example.test' },
  });
  await expect(good).not.toBeValidationError('email');
});

test('an order row shows its status', async ({ page, request }) => {
  const { admin } = await createWorkspace(request);
  await signIn(page, admin);
  await page.goto('/orders');

  const number = page.getByRole('rowheader', { name: 'ORD-1001' });
  const row = page.getByRole('row').filter({ has: number });
  await expect(row).toShowOrderStatus('Draft');
  await expect(row).not.toShowOrderStatus('Paid');
});
