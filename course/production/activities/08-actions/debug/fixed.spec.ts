import { test, expect } from '@playwright/test';

test('send the report', async ({ page }) => {
  // Sign in through the API: the session cookie lands in the page.
  await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  await page.goto('/playground/waiting');

  // A plain click waits until the overlay is gone and the
  // button itself would receive the click.
  await page.getByRole('button', { name: 'Send report' }).click();

  await expect(page.getByText('Report sent')).toBeVisible();
});
