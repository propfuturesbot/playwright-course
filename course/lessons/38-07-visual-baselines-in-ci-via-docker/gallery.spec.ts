import { test, expect } from '@playwright/test';

// The same picture has one baseline per platform:
// ...-chromium-darwin.png on a Mac, ...-chromium-linux.png in
// the container and on the CI runner.
test('the product cards look right', async ({ page }) => {
  await page.goto('/playground/locators');
  const cards = page.getByRole('region', { name: 'Product cards' });
  await expect(cards).toHaveScreenshot('product-cards.png');
});
