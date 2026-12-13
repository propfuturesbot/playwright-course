import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

// The fix: wait as long as the page can really take (4 seconds),
// with the default 5-second assertion timeout. Tag removed.
test('the courier arrives', async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/playground/waiting');
  await expect(
    page.getByText('The courier has arrived'),
  ).toBeVisible();
});
