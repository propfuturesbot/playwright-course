import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

// Two retries, like the table on the docs page assumes.
test.describe.configure({ retries: 2 });

test('the orders table loads', async ({ page }, testInfo) => {
  await signIn(page, {
    email: 'viewer@orderly.test',
    password: 'orderly123',
  });
  if (testInfo.retry === 0) {
    // PLANTED for this lecture: the first attempt meets
    // Orderly's fault switch, so the test is flaky.
    await page.addInitScript(() =>
      localStorage.setItem('orderly.fail', '503'),
    );
  }
  await page.goto('/orders');
  await expect(
    page.getByRole('row', { name: /ORD-1040/ }),
  ).toBeVisible();
});
