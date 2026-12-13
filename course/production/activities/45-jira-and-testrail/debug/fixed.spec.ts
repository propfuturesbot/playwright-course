import { test, expect } from '@playwright/test';

// Uploaded with `trcli -n parse_junit --case-matcher name`:
// each result lands on the TestRail case named in its title.
test.beforeEach(() => {
  const caseId = test.info().title.match(/\[C(\d+)\]/)?.[1];
  expect(caseId, 'no TestRail case ID in the title').toBeTruthy();
  test.info().annotations.push({ type: 'testrail', description: `C${caseId}` });
});

test('[C1] the sign-in page of Orderly', async ({ page }) => {
  await page.goto('/login');
  await expect(
    page.getByRole('heading', { name: 'Sign in', level: 1 }),
  ).toBeVisible();
});

// Brackets added: the pattern trcli reads is [C<digits>].
test('[C2] a seeded user signs in', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('viewer@orderly.test');
  await page.getByLabel('Password').fill('orderly123');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});
