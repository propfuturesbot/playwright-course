import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

// Flaky on purpose. The courier appears 1 to 4 seconds after
// the page loads (Orderly's one random value), but this test
// allows only 2.5 seconds.
test('the courier arrives', async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/playground/waiting');

  await expect(
    page.getByText('The courier has arrived'),
  ).toBeVisible({ timeout: 2_500 });
});
