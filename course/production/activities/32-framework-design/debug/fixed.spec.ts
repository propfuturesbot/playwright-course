import { test, expect } from '@playwright/test';
import { WaitingPage } from './fixed-pages';

test('the courier arrives', async ({ page }) => {
  const made = await page.request.post('/api/test/workspaces');
  const { users } = await made.json();
  await page.request.post('/api/auth/login', {
    data: { email: users.admin.email, password: users.admin.password },
  });

  const waiting = new WaitingPage(page);
  await waiting.goto();
  // The check lives in the test and retries until the courier comes.
  await expect(waiting.courierArrived).toBeVisible();
});
