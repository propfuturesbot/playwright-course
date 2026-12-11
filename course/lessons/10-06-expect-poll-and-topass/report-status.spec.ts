import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

test('poll the API until the report is ready', async ({ page }) => {
  await page.goto('http://localhost:4100/dashboard');

  await expect
    .poll(
      async () => {
        const response = await page.request.get(
          'http://localhost:4100/api/reports/status',
        );
        const body = (await response.json()) as { status: string };
        return body.status;
      },
      {
        message: 'the sales report should become ready',
        timeout: 10_000,
      },
    )
    .toBe('ready');
});

test('reload until the badge says Ready', async ({ page }) => {
  await page.goto('http://localhost:4100/dashboard');
  const badge = page.getByTestId('report-status');

  await expect(async () => {
    await page.reload();
    await expect(badge).toHaveText('Report status: Ready', {
      timeout: 500,
    });
  }).toPass({
    intervals: [1_000, 2_000],
    timeout: 15_000,
  });
});
