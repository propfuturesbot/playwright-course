import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// Four small tests; Azure lists each one in its Tests tab.
test.describe('smoke', () => {
  test('sign-in page', async ({ page }) => {
    await page.goto('/login');
    await expect(
      page.getByRole('heading', { name: 'Sign in' }),
    ).toBeVisible();
  });

  test('store catalog', async ({ page }) => {
    await page.goto('/shop');
    await expect(
      page.getByRole('heading', { name: 'Shop', level: 1 }),
    ).toBeVisible();
    await expect(
      page.getByRole('searchbox', { name: 'Search products' }),
    ).toBeVisible();
  });

  test('dashboard', async ({ page, request }) => {
    const users = await createWorkspace(request);
    await signIn(page, users.admin);
    await page.goto('/dashboard');
    await expect(
      page.getByRole('heading', { name: 'Dashboard' }),
    ).toBeVisible();
  });

  test('orders list', async ({ page, request }) => {
    const users = await createWorkspace(request);
    await signIn(page, users.admin);
    await page.goto('/orders');
    await expect(
      page.getByRole('table', { name: 'Orders' }),
    ).toBeVisible();
  });
});
