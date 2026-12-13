import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

// Before (data): both tests use the shared demo workspace.
// The second assumes the seed; the first already changed it.
test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

test('add a customer', async ({ page }) => {
  const response = await page.request.post('/api/customers', {
    data: { name: 'Rui Okafor', email: 'rui@example.test' },
  });
  expect(response.status()).toBe(201);
});

test('the list counts the seed', async ({ page }) => {
  await page.goto('/customers');
  await expect(
    page.getByText('Showing 1 to 10 of 60 customers'),
  ).toBeVisible();
});
