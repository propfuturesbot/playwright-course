import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  // Sign in without the form: the cookie lands in the browser.
  const login = await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  expect(login.ok()).toBe(true);
});

// ORD-1040 is due on 2026-01-15, the seed day.
test('ORD-1040 is due today on 2026-01-15', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-01-15T10:00:00Z'));
  await page.goto('/orders');

  const row = page.getByRole('row', { name: /ORD-1040/ });
  await expect(row.getByTitle('Jan 15, 2026')).toHaveText('Due today');
});
