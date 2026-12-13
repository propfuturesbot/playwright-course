import { test, expect, devices } from '@playwright/test';

// Emulation checks layout-level facts: viewport, user agent,
// touch. The real Android phone stays on the grid (43.4).
test.use({ ...devices['Pixel 7'] });

test('sign-in page on an emulated Pixel 7', async ({ page }) => {
  await page.goto('/login');
  await expect(
    page.getByRole('heading', { name: 'Sign in', level: 1 }),
  ).toBeVisible();

  const agent = await page.evaluate(() => navigator.userAgent);
  const touch = await page.evaluate(() => navigator.maxTouchPoints);
  expect(agent).toContain('Android');
  expect(page.viewportSize()?.width).toBe(412);
  expect(touch).toBeGreaterThan(0);
});
