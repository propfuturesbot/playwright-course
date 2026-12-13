import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

test('the dashboard has no accessibility violations', async ({
  page,
  request,
}) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
  await page.goto('/dashboard');
  // analyze() scans the page as it is right now: wait first.
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();

  const results = await new AxeBuilder({ page }).analyze();

  expect(results.violations).toEqual([]);
});

// The storefront has a real problem: this test fails on it.
test('the shop has no accessibility violations', async ({
  page,
}) => {
  await page.goto('/shop');
  await expect(
    page.getByRole('heading', { name: 'Shop' }),
  ).toBeVisible();

  const results = await new AxeBuilder({ page }).analyze();

  expect(results.violations).toEqual([]);
});

test('the sign-in page meets WCAG A and AA', async ({ page }) => {
  await page.goto('/login');
  await expect(
    page.getByRole('heading', { name: 'Sign in' }),
  ).toBeVisible();

  // Only the rules tagged WCAG 2.0 and 2.1, levels A and AA.
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();

  expect(results.violations).toEqual([]);
});
