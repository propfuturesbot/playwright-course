import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// The sales report answers after about 3 seconds and the status
// badge turns Ready after about 4. No sleeps: every check below
// retries until it passes or its timeout runs out.
test.describe('slow dashboard', () => {
  test.beforeEach(async ({ page, request }) => {
    const users = await createWorkspace(request);
    await signIn(page, users.admin);
    await page.goto('/dashboard');
  });

  test('stat cards load their values', {
    tag: '@smoke',
  }, async ({ page }) => {
    await expect(page.getByTestId('stat-skeleton')).toHaveCount(0);
    await expect(
      page.getByRole('group', { name: 'Customers' }),
    ).toContainText('60');
  });

  test('the sales report replaces its spinner', async ({
    page,
  }) => {
    const report = page.getByRole('region', {
      name: 'Sales report',
    });
    await expect(
      report.getByRole('progressbar', {
        name: 'Loading sales report',
      }),
    ).toBeVisible();

    await expect(
      report.getByRole('table', { name: 'Sales by category' }),
    ).toBeVisible({ timeout: 10_000 });
    await expect(
      report.getByRole('row', { name: /^Total / }),
    ).toContainText('$13,234.19');
  });

  test('the status badge turns Ready', async ({ page }) => {
    await expect(page.getByTestId('report-status')).toContainText(
      'Ready',
      { timeout: 10_000 },
    );
  });

  test('the status endpoint reports ready', async ({ page }) => {
    // page.request shares the page's session, so this polls the
    // same report clock the badge is polling.
    await expect
      .poll(
        async () => {
          const response = await page.request.get(
            '/api/reports/status',
          );
          return ((await response.json()) as { status: string })
            .status;
        },
        { message: 'report status', timeout: 10_000 },
      )
      .toBe('ready');
  });
});
