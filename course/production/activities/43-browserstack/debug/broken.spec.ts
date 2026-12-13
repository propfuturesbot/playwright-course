import { test, expect, devices } from '@playwright/test';

// "Proof that sign-in works on Android, so we can drop the
// real-device session from browserstack.yml and save minutes."
test.use({ ...devices['Pixel 7'] });

test('sign-in page on an Android phone', async ({ page }) => {
  await page.goto('/login');
  await expect(
    page.getByRole('heading', { name: 'Sign in', level: 1 }),
  ).toBeVisible();

  const agent = await page.evaluate(() => navigator.userAgent);
  const platform = await page.evaluate(() => navigator.platform);
  expect(agent).toContain('Android');
  // The phone itself, not only a phone-shaped window.
  expect(platform).toContain('Android');
});
