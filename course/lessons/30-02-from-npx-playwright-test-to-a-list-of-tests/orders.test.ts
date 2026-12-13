import { test, expect } from '@playwright/test';

console.log(`[pid ${process.pid}] importing orders.test.ts`);

test('the orders page asks you to sign in', async ({ page }) => {
  await page.goto('/orders');
  await expect(page).toHaveURL(/\/login\?next=/);
});
