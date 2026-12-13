import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import type { WorkspaceUsers } from '../_shared/workspace';

test('the sign-in page looks the same', async ({ page }) => {
  await page.goto('/login');
  await expect(page).toHaveScreenshot('login.png');
});

test('the customers table looks the same', async ({
  page,
  request,
}) => {
  // A fixed workspace name: the generated one changes width on
  // every run and moves the whole navigation bar.
  const response = await request.post('/api/test/workspaces', {
    data: { name: 'Visual Suite' },
  });
  const { users } = (await response.json()) as {
    users: WorkspaceUsers;
  };
  await signIn(page, users.admin);
  await page.goto('/customers');

  await expect(page).toHaveScreenshot('customers.png');
});
