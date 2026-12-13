import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

// Keep the trace of a failed attempt, the way CI would.
test.use({ trace: 'retain-on-failure' });
test.describe.configure({ retries: 1 });

test('the customers table loads', async ({ page }, testInfo) => {
  await signIn(page, {
    email: 'viewer@orderly.test',
    password: 'orderly123',
  });
  if (testInfo.retry === 0) {
    // PLANTED for this lecture: the first attempt meets
    // Orderly's fault switch, so it fails and keeps a trace.
    await page.addInitScript(() =>
      localStorage.setItem('orderly.fail', '503'),
    );
  }
  await page.goto('/customers');
  await expect(
    page.getByRole('row', { name: /Avery Abbot/ }),
  ).toBeVisible();
});
