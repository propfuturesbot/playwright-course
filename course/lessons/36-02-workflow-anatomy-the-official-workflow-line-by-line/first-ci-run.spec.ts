import { test, expect } from '@playwright/test';

// What the clean runner proves on every push: the app is up,
// and the demo admin can sign in.
test('Orderly answers its health check', async ({ request }) => {
  const response = await request.get('/api/health');
  await expect(response).toBeOK();
  expect(await response.json()).toMatchObject({ status: 'ok' });
});

test('the demo admin signs in', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('admin@orderly.test');
  await page.getByLabel('Password').fill('orderly123');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});
