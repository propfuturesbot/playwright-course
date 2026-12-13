import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// The test the agent debugs. On camera one expected text is
// changed so it fails; the agent must say: app or test?
test('saving a customer confirms it', async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);

  await page.goto('/customers/new');
  await page.getByLabel('Name').fill('Rui Tanaka');
  await page.getByLabel('Email').fill('rui.tanaka@example.test');
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(
    page.getByRole('status', { name: 'Notifications' }),
  ).toContainText('Customer saved');
  await expect(
    page.getByRole('heading', { name: 'Rui Tanaka' }),
  ).toBeVisible();
});
