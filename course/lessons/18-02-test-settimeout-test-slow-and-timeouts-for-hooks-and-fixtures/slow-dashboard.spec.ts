import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// The sales report is ready after about 4.5 seconds, too close
// to the default 5-second assertion timeout. One assertion
// gets 10 seconds; nothing else changes.
const READY = { timeout: 10_000 };

async function openDashboard(page: Page) {
  await page.goto('/dashboard');
  return page.getByTestId('report-status');
}

test.describe('demo workspace', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    // Every test in this group gets 30 seconds more.
    testInfo.setTimeout(testInfo.timeout + 30_000);
    await signIn(page, {
      email: 'admin@orderly.test',
      password: 'orderly123',
    });
  });

  test('the report becomes ready', async ({ page }) => {
    const status = await openDashboard(page);
    await expect(status).toHaveText('Report status: Ready', READY);
  });

  test('a test marked slow', async ({ page }) => {
    // Triples this test's timeout.
    test.slow();
    const status = await openDashboard(page);
    await expect(status).toHaveText('Report status: Ready', READY);
  });

  test('a test with its own limit', async ({ page }) => {
    test.setTimeout(60_000);
    const status = await openDashboard(page);
    await expect(status).toHaveText('Report status: Ready', READY);
  });
});

test.describe('fresh workspace', () => {
  let page: Page;

  test.beforeAll(async ({ browser }) => {
    // A hook has its own timeout; set it inside the hook.
    test.setTimeout(60_000);
    page = await browser.newPage();
    const users = await createWorkspace(page.request);
    await signIn(page, users.admin);
  });

  test.afterAll(async () => {
    await page.close();
  });

  test('the report in a new workspace', async () => {
    const status = await openDashboard(page);
    await expect(status).toHaveText('Report status: Ready', READY);
    await expect(
      page.getByRole('table', { name: 'Sales by category' }),
    ).toBeVisible();
  });
});
