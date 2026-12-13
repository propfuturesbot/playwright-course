import { test, expect } from '@playwright/test';

// The agent's CLI session, turned into a test by the agent:
// sign in, state-save, close, open again, state-load.
test('a saved admin session survives a restart', async ({ browser }) => {
  const first = await browser.newContext();
  const page = await first.newPage();
  await page.request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  const state = await first.storageState();
  await first.close();

  // The state-load step: the saved state goes into the context.
  const restored = await browser.newContext({ storageState: state });
  const again = await restored.newPage();
  await again.goto('/dashboard');
  await expect(again).toHaveURL(/\/dashboard$/);
  await expect(
    again.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
  await restored.close();
});
