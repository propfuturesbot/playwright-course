import { test, expect } from '@playwright/test';

// Each title carries its TestRail case ID in square brackets,
// for `trcli parse_junit --case-matcher name`.
// C49 and C48 are the cases 45.4's first upload created in the
// Orderly project (TestRail run 13); use your own project's IDs.
test('[C49] the sign-in page of Orderly', async ({ page }) => {
  await page.goto('/login');
  await expect(
    page.getByRole('heading', { name: 'Sign in', level: 1 }),
  ).toBeVisible();
});

test('[C48] a seeded user signs in', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('viewer@orderly.test');
  await page.getByLabel('Password').fill('orderly123');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});
