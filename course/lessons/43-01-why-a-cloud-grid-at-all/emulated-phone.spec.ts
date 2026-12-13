import { test, expect, devices } from '@playwright/test';

// An emulated phone: Playwright's own Chromium, told to look
// like a Pixel 7. Good for layout. Not a real Android phone.
test.use({ ...devices['Pixel 7'] });

test('what emulation changes', async ({ page }) => {
  await page.goto('/login');
  const ua = await page.evaluate(() => navigator.userAgent);
  const touch = await page.evaluate(() => navigator.maxTouchPoints);

  console.log('viewport:', page.viewportSize());
  console.log('user agent:', ua);
  console.log('touch points:', touch);
  expect(page.viewportSize()?.width).toBe(412);
  expect(ua).toContain('Android');
  await expect(
    page.getByRole('heading', { name: 'Sign in' }),
  ).toBeVisible();
});

test('what it does not change', async ({ page, browser }) => {
  await page.goto('/login');
  const platform = await page.evaluate(() => navigator.platform);

  // Underneath: the same desktop browser build, on this machine.
  console.log('engine:', browser.browserType().name(),
    browser.version());
  console.log('platform:', platform);
  expect(browser.browserType().name()).toBe('chromium');
  expect(platform).toMatch(/MacIntel|Linux x86_64|Win32/);
});
