import { test, expect } from '@playwright/test';

test.describe('beforeAll: once per worker', () => {
  test.beforeAll(() => {
    console.log('beforeAll: runs once in each worker');
  });

  test.beforeEach(async ({ page }) => {
    console.log('beforeEach: runs before every test');
    await page.goto('http://localhost:4100/login');
  });

  test('the page has a title', async ({ page }) => {
    await expect(page).toHaveTitle('Sign in · Orderly');
  });

  test('the page has a heading', async ({ page }) => {
    await expect(
      page.getByRole('heading', { name: 'Sign in' }),
    ).toBeVisible();
  });
});
