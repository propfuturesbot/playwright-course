import { test, expect } from '@playwright/test';

// House rule from the Sauce run: every title must be plain
// printable ASCII, so check it here before saucectl uploads.
test.beforeEach(() => {
  expect(test.info().title).toMatch(/^[\x20-\x7E]+$/);
});

test('the sign-in page of Orderly', async ({ page }) => {
  await page.goto('/login');
  await expect(
    page.getByRole('heading', { name: 'Sign in', level: 1 }),
  ).toBeVisible();
});

// Retyped: no curly apostrophe (U+2019) from the Jira story.
test('the viewer dashboard after sign-in', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('viewer@orderly.test');
  await page.getByLabel('Password').fill('orderly123');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});
