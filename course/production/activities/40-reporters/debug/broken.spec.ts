import { test, expect } from '@playwright/test';

// The nightly run: green tests, plus a Slack message from the custom
// reporter given on the command line (slack-reporter.broken.ts).
test('dashboard shows a customer count', async ({ page }) => {
  await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  await page.goto('/dashboard');
  await expect(
    page.getByRole('group', { name: 'Customers' }),
  ).toContainText(/\d+/);
});
