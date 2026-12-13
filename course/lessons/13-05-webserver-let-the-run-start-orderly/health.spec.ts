import { test, expect } from '@playwright/test';

test('Orderly answers on /api/health', async ({ request }) => {
  const response = await request.get('/api/health');
  await expect(response).toBeOK();
  expect(await response.json()).toMatchObject({ status: 'ok' });
});

test('the wait group became ORDERLY_URL', async ({ page }) => {
  test.skip(!process.env.ORDERLY_URL, 'Needs webserver.config.ts');
  await page.goto(`${process.env.ORDERLY_URL}/login`);
  await expect(
    page.getByRole('heading', { name: 'Sign in' }),
  ).toBeVisible();
});
