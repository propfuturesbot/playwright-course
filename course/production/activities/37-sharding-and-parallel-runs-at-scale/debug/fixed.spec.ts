import { test, expect } from '@playwright/test';

const lena = { name: 'Lena Novak', email: 'lena@example.test' };

// Every test gets its own workspace and makes its own data,
// so it passes in whichever shard (and machine) it lands.
test.beforeEach(async ({ page }) => {
  const created = await page.request.post('/api/test/workspaces');
  const { admin } = (await created.json()).users;
  const response = await page.request.post('/api/auth/login', {
    data: { email: admin.email, password: admin.password },
  });
  expect(response.ok()).toBe(true);
});

test('add Lena as a customer', async ({ page }) => {
  const response = await page.request.post('/api/customers', { data: lena });
  expect(response.status()).toBe(201);
});

test('the search finds Lena', async ({ page }) => {
  await page.request.post('/api/customers', { data: lena });
  await page.goto('/customers');
  await page
    .getByRole('searchbox', { name: 'Search customers' })
    .fill('Lena Novak');
  const table = page.getByRole('table', { name: 'Customers' });
  await expect(table.getByRole('link', { name: 'Lena Novak' })).toBeVisible();
});
