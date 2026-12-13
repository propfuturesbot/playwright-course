import { test as setup, expect } from '@playwright/test';
import { createWorkspace } from '../_shared/workspace';
import { stateFile } from './state-file';

setup('add a passkey and sign in with it', async ({
  page,
  context,
  request,
}) => {
  // A virtual authenticator answers navigator.credentials.
  await context.credentials.install();

  const { admin } = await createWorkspace(request);
  await page.goto('/login');
  await page.getByLabel('Email').fill(admin.email);
  await page.getByLabel('Password').fill(admin.password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL('**/dashboard');

  await page.goto('/account/passkeys');
  await page.getByRole('button', { name: 'Add a passkey' }).click();
  await expect(
    page.getByRole('row', { name: /Passkey 1/ }),
  ).toBeVisible();

  // Sign out, then back in with the passkey only.
  await context.clearCookies();
  await page.goto('/login/passkey');
  await page.getByRole('button', { name: 'Use a passkey' }).click();
  await page.waitForURL('**/dashboard');

  expect(await context.credentials.get()).toHaveLength(1);
  await context.storageState({
    path: stateFile,
    indexedDB: true,
    credentials: true,
  });
});
