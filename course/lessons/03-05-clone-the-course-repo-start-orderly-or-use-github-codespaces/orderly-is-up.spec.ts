import { test, expect } from '@playwright/test';

// After `npm ci` and `npm start`: is Orderly really up?
test('the health check answers ok', async ({ request }) => {
  const response = await request.get('/api/health');
  await expect(response).toBeOK();
  expect(await response.json()).toEqual({
    status: 'ok',
    version: '0.1.0',
  });
});

test('the sign-in page opens', async ({ page }) => {
  await page.goto('/login');
  await expect(page).toHaveTitle('Sign in · Orderly');
  await expect(
    page.getByRole('heading', { name: 'Sign in' }),
  ).toBeVisible();
});
