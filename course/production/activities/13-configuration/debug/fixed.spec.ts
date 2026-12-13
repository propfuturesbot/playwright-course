import { test, expect } from '@playwright/test';

// The spec is fine. Run it with the config next to it (-c).
test('the sign-in page opens through baseURL', async ({ page }) => {
  await page.goto('/login');
  await expect(
    page.getByRole('heading', { name: 'Sign in' }),
  ).toBeVisible();
});

test('the API answers through baseURL', async ({ request }) => {
  const response = await request.get('/api/health');
  await expect(response).toBeOK();
});
