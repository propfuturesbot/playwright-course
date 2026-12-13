import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

// Every test fails on purpose: each one runs out a different
// clock, and each error names the clock that ran out.
test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

test('the expect clock: 5 seconds', async ({ page }) => {
  // PLANTED: every API call of the page answers 2 seconds late,
  // so the report is still running when the assertion gives up.
  await page.addInitScript(() =>
    localStorage.setItem('orderly.delay', '2000'),
  );
  await page.goto('/dashboard');
  await expect(page.getByTestId('report-status')).toHaveText(
    'Report status: Ready',
  );
});

test('the action clock: off unless you set it', async ({
  page,
}) => {
  await page.goto('/playground/waiting');
  // This button is enabled after 3 seconds. 1 is not enough.
  await page
    .getByRole('button', { name: 'Confirm booking' })
    .click({ timeout: 1_000 });
});

test('the navigation clock: off unless you set it', async ({
  page,
}) => {
  await page.goto('/dashboard');
  await page.waitForURL('**/reports', { timeout: 2_000 });
});

test('the test clock: 30 seconds, here 3', async ({ page }) => {
  test.setTimeout(3_000);
  await page.addInitScript(() =>
    localStorage.setItem('orderly.delay', '2000'),
  );
  await page.goto('/dashboard');
  // The assertion may wait 10 seconds; the test has only 3.
  await expect(page.getByTestId('report-status')).toHaveText(
    'Report status: Ready',
    { timeout: 10_000 },
  );
});
