import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

async function roleShown(page: Page, role: string) {
  await page.goto('/customers');
  await page.getByRole('button', { name: 'Account' }).click();
  await expect(page.getByText(`Role: ${role}`)).toBeVisible();
}

test('one browser, two contexts, two users', async ({
  browser,
  request,
}) => {
  const users = await createWorkspace(request);

  // A context is a fresh, empty browser profile: own cookies.
  const adminContext = await browser.newContext();
  const viewerContext = await browser.newContext();
  const adminPage = await adminContext.newPage();
  const viewerPage = await viewerContext.newPage();

  await signIn(adminPage, users.admin);
  await signIn(viewerPage, users.viewer);
  await roleShown(adminPage, 'admin');
  await roleShown(viewerPage, 'viewer');

  // Same browser, different session cookies.
  const adminCookies = await adminContext.cookies();
  const viewerCookies = await viewerContext.cookies();
  expect(adminCookies[0].value).not.toBe(viewerCookies[0].value);
  expect(adminContext.browser()).toBe(viewerContext.browser());

  await adminContext.close();
  await viewerContext.close();
});

test('frames live inside a page', async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/playground/frames');
  await expect(
    page
      .frameLocator('iframe[title="Payment form"]')
      .getByRole('button', { name: 'Pay' }),
  ).toBeVisible();

  // The main frame is the page itself; iframes are its children.
  const urls = page.frames().map((frame) => frame.url());
  console.log(urls);
  expect(urls[0]).toBe('http://localhost:4100/playground/frames');
  expect(urls).toContain(
    'http://localhost:4100/frames/payment.html',
  );
  expect(page.mainFrame().url()).toBe(urls[0]);
});
