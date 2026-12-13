import { test, expect } from '@playwright/test';

test('page: the sign-in form', async ({ page }) => {
  await page.goto('/login');
  await expect(
    page.getByRole('button', { name: 'Sign in' }),
  ).toBeDisabled();
});

test('request: no browser page at all', async ({ request }) => {
  const response = await request.get('/api/health');
  await expect(response).toBeOK();
  expect(await response.json()).toMatchObject({ status: 'ok' });
});

test('browserName: branch on the browser', async ({
  browserName,
}) => {
  console.log(`running on ${browserName}`);
  expect(['chromium', 'firefox', 'webkit']).toContain(browserName);
});

test.describe('one browser, a new context per test', () => {
  test('first test leaves a mark', async ({ context, page }) => {
    await page.goto('/login');
    await context.addCookies([
      { name: 'mark', value: 'first', url: page.url() },
    ]);
    expect(await context.cookies()).toHaveLength(1);
  });

  test('second test sees none of it', async ({
    browser,
    context,
  }) => {
    console.log(`browser ${browser.version()}`);
    expect(await context.cookies()).toEqual([]);
  });
});
