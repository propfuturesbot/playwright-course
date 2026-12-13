import { test, expect } from '@playwright/test';

test('log in once, reuse the saved state', async ({
  page, browser, baseURL,
}, testInfo) => {
  const authFile = testInfo.outputPath('user.json');
  // Orderly's delay switch: the login answer comes 1.5 s late.
  await page.route('**/api/auth/login', (route) =>
    route.continue({
      headers: { ...route.request().headers(), 'x-orderly-delay': '1500' },
    }));

  await page.goto('/login');
  await page.getByLabel('Email').fill('admin@orderly.test');
  await page.getByLabel('Password').fill('orderly123');
  await page.getByRole('button', { name: 'Sign in' }).click();
  // Wait until signed in: the cookie is set, then save.
  await page.waitForURL('**/dashboard');
  await page.context().storageState({ path: authFile });

  // A new context that starts from the saved file.
  const context = await browser.newContext({ baseURL, storageState: authFile });
  const second = await context.newPage();
  await second.goto('/dashboard');
  await expect(second).toHaveURL(/\/dashboard$/);
  await expect(second.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  await context.close();
});
