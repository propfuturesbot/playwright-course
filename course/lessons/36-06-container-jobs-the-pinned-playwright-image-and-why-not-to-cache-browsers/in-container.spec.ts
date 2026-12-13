import { test, expect } from '@playwright/test';

// Runs on browsers that came with the image, not downloaded
// by the job.
test('Orderly answers inside the container', async ({
  request,
}) => {
  const response = await request.get('/api/health');
  await expect(response).toBeOK();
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
