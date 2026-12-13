import { test, expect } from '@playwright/test';

// Orderly is seeded on 2026-01-15 (ORDERLY_SEED_DATE), and ORD-1040
// is due on the seed day. The cell's title holds the full date.
test('ORD-1040 shows its due date', async ({ page }) => {
  await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  await page.goto('/orders');
  const due = new Date('2026-01-15').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC', // Orderly shows every date in UTC
  });
  const row = page.getByRole('row', { name: /ORD-1040/ });
  await expect(row.getByTitle(due)).toBeVisible();
});
