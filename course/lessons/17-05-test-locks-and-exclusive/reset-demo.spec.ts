import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { demoAdmin } from './demo-board';

// Resetting the shared workspace would pull the data out from
// under any other test, so this one runs alone.
test('reset the demo workspace', {
  lock: '-exclusive-',
}, async ({ page }) => {
  await signIn(page, demoAdmin);
  const response = await page.request.post('/api/test/reset');
  expect(response.ok()).toBe(true);

  await page.goto('/tasks');
  await expect(page.getByTestId('column-count-done')).toHaveText(
    '3 tasks',
  );
});
