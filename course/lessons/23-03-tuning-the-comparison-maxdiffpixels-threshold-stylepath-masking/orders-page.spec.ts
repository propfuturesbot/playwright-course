import path from 'node:path';
import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

// The due labels change every day: "Due today", "Overdue by 1 day".
async function openOrders(page: Page, today: string) {
  await page.clock.setFixedTime(new Date(`${today}T10:00:00Z`));
  await page.goto('/orders');
  await expect(page.getByRole('table', { name: 'Orders' }))
    .toBeVisible();
  await page.mouse.move(-1, -1);
}

for (const today of ['2026-01-15', '2026-01-16']) {
  test(`mask the due dates on ${today}`, async ({ page }) => {
    await openOrders(page, today);
    await expect(page).toHaveScreenshot('orders-masked.png', {
      mask: [page.getByRole('cell', { name: /Due|Overdue/ })],
    });
  });

  test(`hide them with a stylesheet on ${today}`, async ({
    page,
  }) => {
    await openOrders(page, today);
    await expect(page).toHaveScreenshot('orders-styled.png', {
      stylePath: path.join(__dirname, 'hide-due-dates.css'),
    });
  });
}

test('strict, with a small allowance', async ({ page }) => {
  await openOrders(page, '2026-01-15');
  await expect(page).toHaveScreenshot('orders.png', {
    threshold: 0.1,
    maxDiffPixels: 20,
  });
});
