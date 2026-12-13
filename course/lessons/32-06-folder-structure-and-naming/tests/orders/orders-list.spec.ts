import { test, expect } from '../../src/fixtures';

test('the orders list opens', async ({ page }) => {
  await page.goto('/orders');
  await expect(
    page.getByRole('heading', { name: 'Orders' }),
  ).toBeVisible();
});
