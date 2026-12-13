import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

type Order = { id: string; number: string };
type AuditEntry = { method: string; path: string; status: number };

// signIn() puts the session cookie in the page's context, and
// page.request shares that context: one sign-in serves the
// browser and the API calls alike.
test.beforeEach(async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
});

test('an order made through the API shows in the table', {
  tag: '@smoke',
}, async ({
  page,
}) => {
  const order = await test.step('API: create it', async () => {
    const response = await page.request.post('/api/orders', {
      data: {
        customerId: 'cus_021',
        lines: [{ productId: 'prd_008', quantity: 1 }],
        status: 'placed',
      },
    });
    expect(response.status()).toBe(201);
    return (await response.json()) as Order;
  });

  await test.step('UI: find it on the orders page', async () => {
    await page.goto('/orders');
    const row = page
      .getByRole('table')
      .getByRole('row')
      .filter({
        has: page.getByRole('link', { name: order.number }),
      });
    await expect(row).toContainText('Avery Ingram');
    await expect(row).toContainText('Placed');
  });
});

test('a customer deleted in the UI is gone from the API', async ({
  page,
}) => {
  await test.step('UI: delete Avery Ingram', async () => {
    await page.goto('/customers/cus_021');
    page.once('dialog', (dialog) => dialog.accept());
    await page
      .getByRole('button', { name: 'Delete customer' })
      .click();
    await expect(page).toHaveURL('/customers');
  });

  await test.step('API: the customer is 404', async () => {
    const response = await page.request.get(
      '/api/customers/cus_021',
    );
    expect(response.status()).toBe(404);
  });

  await test.step('API: the audit log has the delete', async () => {
    const response = await page.request.get('/api/audit');
    const audit = (await response.json()) as {
      items: AuditEntry[];
    };
    expect(audit.items).toContainEqual(
      expect.objectContaining({
        method: 'DELETE',
        path: '/api/customers/cus_021',
        status: 200,
      }),
    );
  });
});
