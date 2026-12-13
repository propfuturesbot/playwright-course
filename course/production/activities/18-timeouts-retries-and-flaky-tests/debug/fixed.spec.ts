import { test, expect } from '@playwright/test';

// Widens the race: Orderly's delay switch makes every API call
// of the page 2 s late (the test's own API calls are not).
test.use({ storageState: { cookies: [], origins: [{
  origin: `http://localhost:${process.env.ORDERLY_PORT ?? 4100}`,
  localStorage: [{ name: 'orderly.delay', value: '2000' }],
}] } });

test('the new order is saved', async ({ page, request }) => {
  const { users } = await (await request.post('/api/test/workspaces')).json();
  await page.request.post('/api/auth/login', {
    data: { email: users.admin.email, password: users.admin.password },
  });
  await page.goto('/orders/new');
  await page.getByRole('combobox', { name: 'Customer' }).fill('Avery Abbot');
  await page.getByRole('option', { name: 'Avery Abbot' }).click();
  await page.getByRole('combobox', { name: 'Product' })
    .selectOption({ label: 'Notebook A5 ($4.50)' });
  await page.getByRole('button', { name: 'Place order' }).click();
  await page.getByRole('dialog', { name: 'Place order?' })
    .getByRole('button', { name: 'Place order' }).click();

  // Wait for what the user waits for, then ask the API.
  await expect(page.getByRole('heading', { name: 'Order ORD-1041' })).toBeVisible();
  const response = await page.request.get('/api/orders');
  expect((await response.json()).total).toBe(41);
});
