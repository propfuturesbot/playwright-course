import { test, expect } from '@playwright/test';

// The same sign-in on every platform in browserstack.yml,
// including a real Android phone. The annotation records what
// the device reported, for the dashboard and the report.
test('a seeded user signs in', async ({ page }) => {
  await page.goto('/login');
  const width = await page.evaluate(() => window.innerWidth);
  const agent = await page.evaluate(() => navigator.userAgent);
  test.info().annotations.push({
    type: 'device',
    description: `${width}px wide, ${agent}`,
  });

  await page.getByLabel('Email').fill('viewer@orderly.test');
  await page.getByLabel('Password').fill('orderly123');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});
