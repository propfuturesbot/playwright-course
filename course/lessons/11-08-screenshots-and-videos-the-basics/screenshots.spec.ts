import { test, expect } from '@playwright/test';
import { stat } from 'node:fs/promises';
import { signIn } from '../_shared/sign-in';

// Record every test; keep the video only when the test fails.
test.use({ video: 'retain-on-failure' });

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

test('three kinds of screenshot', async ({ page }, testInfo) => {
  await page.goto('http://localhost:4100/dashboard');
  await expect(
    page.getByRole('table', { name: 'Sales by category' }),
  ).toBeVisible();

  // What is in the window right now.
  const visible = testInfo.outputPath('dashboard.png');
  await page.screenshot({ path: visible });

  // The whole page, as if the screen were very tall.
  const full = testInfo.outputPath('dashboard-full.png');
  await page.screenshot({ path: full, fullPage: true });

  // One element only.
  await page.goto('http://localhost:4100/orders/ord_022');
  const lines = page.getByRole('table', { name: 'Line items' });
  const summary = testInfo.outputPath('order-lines.png');
  await lines.screenshot({ path: summary });

  for (const file of [visible, full, summary]) {
    expect((await stat(file)).size).toBeGreaterThan(0);
  }
  await testInfo.attach('order lines', { path: summary });
});
