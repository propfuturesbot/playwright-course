import { test, expect } from '@playwright/test';

const admin = { email: 'admin@orderly.test', password: 'orderly123' };

test.beforeEach(async ({ page }) => {
  // Sign in without the form: the cookie lands in the browser.
  const response = await page.request.post('/api/auth/login', {
    data: admin,
  });
  expect(response.ok()).toBe(true);
});

test('add Lena as a customer', async ({ page }) => {
  const response = await page.request.post('/api/customers', {
    data: { name: 'Lena Novak', email: 'lena@example.test' },
  });
  expect(response.status()).toBe(201);
});

test('the search finds Lena', async ({ page }) => {
  await page.goto('/customers');
  await page
    .getByRole('searchbox', { name: 'Search customers' })
    .fill('Lena Novak');
  const table = page.getByRole('table', { name: 'Customers' });
  await expect(
    table.getByRole('link', { name: 'Lena Novak' }),
  ).toBeVisible();
});
