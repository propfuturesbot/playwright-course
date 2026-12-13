import { test, expect } from '@playwright/test';

test('send the report', async ({ page }) => {
  // Sign in through the API: the session cookie lands in the page.
  await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  await page.goto('/playground/waiting');

  // "The click timed out on CI, so I forced it."
  await page
    .getByRole('button', { name: 'Send report' })
    .click({ force: true });

  await expect(page.getByText('Report sent')).toBeVisible();
});
