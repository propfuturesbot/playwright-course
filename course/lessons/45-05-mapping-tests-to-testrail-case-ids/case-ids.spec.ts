import { test, expect } from '@playwright/test';

// Each title carries its TestRail case ID in square brackets,
// for `trcli parse_junit --case-matcher name`.
// C1 and C2 are PLACEHOLDERS: replace them with the IDs of the
// cases in your TestRail project before the upload (notes.md).
test('[C1] the sign-in page of Orderly', async ({ page }) => {
  await page.goto('/login');
  await expect(
    page.getByRole('heading', { name: 'Sign in', level: 1 }),
  ).toBeVisible();
});

test('[C2] a seeded user signs in', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('viewer@orderly.test');
  await page.getByLabel('Password').fill('orderly123');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});
