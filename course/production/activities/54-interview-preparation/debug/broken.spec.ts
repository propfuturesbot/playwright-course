import { test, expect } from '@playwright/test';

// Interview task: "This test should open Avery Abbot from the
// customers table. It fails. Fix it, and talk while you do."
test('open a customer from the table', async ({ page }) => {
  await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  await page.goto('/customers');
  await page.waitForTimeout(2000);

  const table = page.getByRole('table', { name: 'Customers' });
  const avery = table.getByRole('row').getByRole('link');
  await avery.click();

  expect(
    await page.getByRole('heading', { level: 1 }).textContent(),
  ).toBe('Avery Abbot');
});
