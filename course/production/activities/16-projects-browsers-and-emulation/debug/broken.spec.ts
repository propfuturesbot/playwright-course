import { test, expect, devices } from '@playwright/test';

// A big touch screen: Pixel 5 touch and mobile behaviour,
// with a landscape tablet's viewport.
test.use({
  viewport: { width: 1280, height: 800 },
  ...devices['Pixel 5'],
});

test('a big touch screen keeps the sign-in link', async ({ page }) => {
  await page.goto('/');
  // The store hides "Sign in" only below 900 px.
  await expect(
    page.getByRole('link', { name: 'Sign in', exact: true }),
  ).toBeVisible();
  await page
    .getByRole('region', { name: 'Featured product' })
    .getByRole('button', { name: 'Add to cart' })
    .tap();
  await expect(
    page.getByRole('link', { name: 'Cart, 1 item' }),
  ).toBeVisible();
});
