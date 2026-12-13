import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

// What `-s=admin` and `-s=viewer` give the agent: two browser
// contexts, each with its own cookies.
test('two sessions do not share a login', async ({ browser }) => {
  const admin = await browser.newContext();
  const viewer = await browser.newContext();
  const adminPage = await admin.newPage();
  const viewerPage = await viewer.newPage();
  await signIn(adminPage, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await signIn(viewerPage, {
    email: 'viewer@orderly.test',
    password: 'orderly123',
  });

  for (const [page, role] of [
    [adminPage, 'admin'],
    [viewerPage, 'viewer'],
  ] as const) {
    await page.goto('/customers');
    await page.getByRole('button', { name: 'Account' }).click();
    await expect(page.getByText(`Role: ${role}`)).toBeVisible();
  }
  await admin.close();
  await viewer.close();
});

// What `state-save` then `state-load` do across a restart.
test('a saved state signs a session in', async ({ browser }) => {
  const first = await browser.newContext();
  const page = await first.newPage();
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  const state = await first.storageState();
  await first.close();

  const fresh = await browser.newContext();
  const loggedOut = await fresh.newPage();
  await loggedOut.goto('/dashboard');
  await expect(loggedOut).toHaveURL(/\/login\?next=/);
  await fresh.close();

  const restored = await browser.newContext({
    storageState: state,
  });
  const again = await restored.newPage();
  await again.goto('/dashboard');
  await expect(
    again.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
  await restored.close();
});
