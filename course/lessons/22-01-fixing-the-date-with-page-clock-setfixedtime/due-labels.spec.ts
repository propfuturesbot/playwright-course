import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

// ORD-1040 is due on 2026-01-15. Two "todays", two labels.
const days = [
  { today: '2026-01-15T10:00:00Z', label: 'Due today' },
  { today: '2026-01-12T10:00:00Z', label: 'Due in 3 days' },
];

for (const { today, label } of days) {
  test(`ORD-1040 on ${today.slice(0, 10)}`, async ({ page }) => {
    // Fix the page's clock before the page starts.
    await page.clock.setFixedTime(new Date(today));
    await page.goto('/orders');

    const row = page.getByRole('row', { name: /ORD-1040/ });
    await expect(row.getByRole('cell', { name: label }))
      .toBeVisible();
    // The absolute date does not move with the clock.
    await expect(row.getByTitle('Jan 15, 2026')).toHaveText(label);
  });
}
