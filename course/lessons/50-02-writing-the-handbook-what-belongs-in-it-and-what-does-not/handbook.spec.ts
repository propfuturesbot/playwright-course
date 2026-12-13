import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// A test written by the handbook's rules: a fresh workspace,
// sign-in through the helper, getByRole, web-first assertions.
test('a viewer cannot delete a customer', async ({
  page,
  request,
}) => {
  const users = await createWorkspace(request);
  await signIn(page, users.viewer);

  await page.goto('/customers/cus_001');
  page.once('dialog', (dialog) => dialog.accept());
  await page
    .getByRole('button', { name: 'Delete customer' })
    .click();

  await expect(
    page.getByRole('status', { name: 'Notifications' }),
  ).toContainText('You do not have permission to do that.');
  await expect(
    page.getByRole('heading', { name: 'Avery Abbot' }),
  ).toBeVisible();
});
