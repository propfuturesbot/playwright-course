import { test, expect } from '@playwright/test';

// Results for Xray. On the first import Xray creates a Test
// issue for each test case it does not know; afterwards a
// test_key annotation ties a test to its existing Test issue,
// for example: annotation: { type: 'test_key', description:
// 'ORD-20' } (use the key Xray created on your site).
test('the sign-in page of Orderly', async ({ page }) => {
  await page.goto('/login');
  await expect(
    page.getByRole('heading', { name: 'Sign in', level: 1 }),
  ).toBeVisible();
});

test('a seeded user signs in', {
  annotation: {
    type: 'test_description',
    description: 'The seeded viewer signs in with the form.',
  },
}, async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('viewer@orderly.test');
  await page.getByLabel('Password').fill('orderly123');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});
