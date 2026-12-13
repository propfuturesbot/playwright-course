import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

// Red run 1, test bug: "Export CSV" is a button, not a link.
test('export the customers', async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/customers');
  const download = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Export CSV' }).click();
  expect((await download).suggestedFilename()).toMatch(/\.csv$/);
});
