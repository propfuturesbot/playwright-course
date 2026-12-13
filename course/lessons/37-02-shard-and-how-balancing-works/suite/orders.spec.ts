import { test, expect } from '@playwright/test';
import { signIn } from '../../_shared/sign-in';
import { createWorkspace } from '../../_shared/workspace';

test.beforeEach(async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
  await page.goto('/orders');
});

test('orders table lists ORD-1040', async ({ page }) => {
  await expect(
    page.getByRole('link', { name: 'ORD-1040' }),
  ).toBeVisible();
});

test('status tabs start on All', async ({ page }) => {
  await expect(
    page.getByRole('tab', { name: 'All' }),
  ).toHaveAttribute('aria-selected', 'true');
});
