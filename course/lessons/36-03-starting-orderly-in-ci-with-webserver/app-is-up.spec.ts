import { test, expect } from '@playwright/test';

// No start step and no sleep: webServer started Orderly and
// waited for /api/health before this file ran.
test('the health check answers', async ({ request }) => {
  const response = await request.get('/api/health');
  await expect(response).toBeOK();
  expect(await response.json()).toMatchObject({ status: 'ok' });
});

test('the sign-in page is served', async ({ page }) => {
  await page.goto('/login');
  await expect(
    page.getByRole('heading', { name: 'Sign in' }),
  ).toBeVisible();
});
