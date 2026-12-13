import { test as base } from '@playwright/test';
import { createWorkspace } from '../_shared/workspace';
import type { TestUser } from '../_shared/workspace';
import { signIn } from '../_shared/sign-in';

type Seeded = {
  admin: TestUser;
  customer: { id: string; name: string; email: string };
  order: { id: string; number: string };
};

export const test = base.extend<{ seeded: Seeded }>({
  seeded: async ({ request, page }, use) => {
    const { admin } = await createWorkspace(request);
    const headers = { Authorization: `Bearer ${admin.token}` };

    // The stage crew: data goes in through the API.
    const customer = await (
      await request.post('/api/customers', {
        headers,
        data: { name: 'Robin Vale', email: 'robin@example.test' },
      })
    ).json();
    const order = await (
      await request.post('/api/orders', {
        headers,
        data: {
          customerId: customer.id,
          lines: [{ productId: 'prd_001', quantity: 2 }],
          status: 'placed',
        },
      })
    ).json();

    await signIn(page, admin);
    await use({ admin, customer, order });

    // Tidy up: cancel the order, then delete the customer.
    await request.post(`/api/orders/${order.id}/status`, {
      headers,
      data: { status: 'cancelled', reason: 'Test data' },
    });
    await request.delete(`/api/customers/${customer.id}`, {
      headers,
    });
  },
});

export { expect } from '@playwright/test';
