import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

// The same test runs with a local browser or a remote one.
// Only the config decides where the browser lives.
test('the customers table loads', async ({ page }) => {
  await signIn(page, {
    email: 'viewer@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/customers');
  // Where is this browser really running?
  const platform = await page.evaluate(() => navigator.platform);
  console.log(`browser platform: ${platform}`);
  await expect(
    page.getByRole('table', { name: 'Customers' }),
  ).toBeVisible();
});
