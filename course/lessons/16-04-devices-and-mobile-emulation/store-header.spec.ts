import { test, expect } from '@playwright/test';

test.describe('on a phone', () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(!isMobile, 'Runs in the phone projects only');
  });

  test('the header drops the sign-in link', async ({ page }) => {
    await page.goto('/');
    await expect(
      page.getByRole('link', { name: 'Sign in', exact: true }),
    ).toBeHidden();
    await expect(
      page.getByRole('link', { name: 'Cart, 0 items' }),
    ).toBeVisible();
  });

  test('add to cart with a tap', async ({ page }) => {
    await page.goto('/');
    await page
      .getByRole('region', { name: 'Featured product' })
      .getByRole('button', { name: 'Add to cart' })
      .tap();
    await expect(
      page.getByRole('link', { name: 'Cart, 1 item' }),
    ).toBeVisible();
  });
});

test.describe('on a desktop', () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(isMobile, 'Runs in the desktop project only');
  });

  test('the header shows the sign-in link', async ({ page }) => {
    await page.goto('/');
    await expect(
      page.getByRole('link', { name: 'Sign in', exact: true }),
    ).toBeVisible();
  });
});
