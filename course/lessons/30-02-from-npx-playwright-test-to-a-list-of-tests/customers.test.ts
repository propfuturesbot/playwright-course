import { test, expect } from '@playwright/test';

console.log(`[pid ${process.pid}] importing customers.test.ts`);

test('the sign-in page opens', async ({ page }) => {
  await page.goto('/login');
  await expect(
    page.getByRole('heading', { name: 'Sign in' }),
  ).toBeVisible();
});

test('the customers API needs a session', async ({ request }) => {
  const response = await request.get('/api/customers');
  expect(response.status()).toBe(401);
});
