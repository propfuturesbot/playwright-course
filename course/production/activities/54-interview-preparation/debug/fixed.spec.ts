import { test, expect } from '@playwright/test';

// Interview task, fixed: one row by its text (not .first()),
// no fixed wait, and a web-first assertion that retries.
test('open a customer from the table', async ({ page }) => {
  await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  await page.goto('/customers');

  const table = page.getByRole('table', { name: 'Customers' });
  const avery = table
    .getByRole('row')
    .filter({ hasText: 'Avery Abbot' })
    .getByRole('link', { name: 'Avery Abbot' });
  await avery.click();

  await expect(
    page.getByRole('heading', { name: 'Avery Abbot', level: 1 }),
  ).toBeVisible();
});
