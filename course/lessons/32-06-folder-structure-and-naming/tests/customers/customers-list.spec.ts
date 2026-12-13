import { test, expect } from '../../src/fixtures';

test('the customers list opens', async ({ page }) => {
  await page.goto('/customers');
  await expect(
    page.getByRole('table', { name: 'Customers' }),
  ).toBeVisible();
});
