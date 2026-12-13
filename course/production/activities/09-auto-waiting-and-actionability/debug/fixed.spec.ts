import { test, expect } from '@playwright/test';

test('the slow dashboard shows the sales report', async ({ page }) => {
  await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  // Orderly's delay switch: every API call of the app is 1 s slower,
  // like the CI machine on a busy day.
  await page.addInitScript(() => {
    window.localStorage.setItem('orderly.delay', '1000');
  });
  await page.goto('/dashboard');

  // No sleep: the assertion checks again and again until the
  // table is there, for up to 10 seconds.
  const table = page.getByRole('table', { name: 'Sales by category' });
  await expect(table).toBeVisible({ timeout: 10_000 });
});
