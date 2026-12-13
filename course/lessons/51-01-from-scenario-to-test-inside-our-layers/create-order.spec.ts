import { test, expect } from './fixtures';

// Scenario ORD-01 (P1): create an order, then find it in the
// orders table and in the audit log.
test('ORD-01 a placed order shows in orders and audit', async ({
  page,
  orderForm,
  api,
}) => {
  await orderForm.open();
  await orderForm.place('Dana Birch', 'Task chair ($189.00)');

  await expect(
    page.getByRole('status', { name: 'Notifications' }),
  ).toContainText('Order ORD-1041 placed');
  await expect(
    page.getByRole('heading', { name: 'Order ORD-1041' }),
  ).toBeVisible();

  await page.goto('/orders');
  const firstRow = page
    .getByRole('table', { name: 'Orders' })
    .getByRole('row')
    .nth(1);
  await expect(firstRow).toContainText('ORD-1041');
  await expect(firstRow).toContainText('Dana Birch');
  await expect(firstRow).toContainText('$189.00');

  const audit = await api.get('/api/audit?limit=5');
  expect(audit.ok()).toBe(true);
  const { items } = await audit.json();
  expect(items).toContainEqual(
    expect.objectContaining({
      method: 'POST',
      path: '/api/orders',
      status: 201,
    }),
  );
});
