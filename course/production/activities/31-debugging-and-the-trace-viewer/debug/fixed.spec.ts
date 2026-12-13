import { test, expect } from '@playwright/test';

// Orderly is seeded with ORDERLY_SEED_DATE=2026-01-15, so every
// order's due date is a fixed offset from 15 January 2026.
test('ORD-1033 is due in 3 days', async ({ page }) => {
  const made = await page.request.post('/api/test/workspaces');
  const { users } = await made.json();
  await page.request.post('/api/auth/login', {
    data: { email: users.admin.email, password: users.admin.password },
  });

  // The label counts from the browser's "today": pin it.
  await page.clock.setFixedTime(new Date('2026-01-15T10:00:00Z'));
  await page.goto('/orders');

  const row = page.getByRole('row', { name: /ORD-1033/ });
  await expect(
    row.getByRole('cell', { name: 'Due in 3 days' }),
  ).toBeVisible();
});
