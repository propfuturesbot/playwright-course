import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// The smoke slice the pull request gate runs on every change.
test('the dashboard opens for a signed-in admin', {
  tag: '@smoke',
}, async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);

  await page.goto('/dashboard');

  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});

test('the customers list opens', {
  tag: '@smoke',
}, async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);

  await page.goto('/customers');

  await expect(
    page.getByRole('heading', { name: 'Customers' }),
  ).toBeVisible();
});
