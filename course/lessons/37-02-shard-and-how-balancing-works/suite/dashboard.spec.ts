import { test, expect } from '@playwright/test';
import { signIn } from '../../_shared/sign-in';
import { createWorkspace } from '../../_shared/workspace';

test('the sales report finishes loading', async ({
  page,
  request,
}) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
  await page.goto('/dashboard');
  // The report answers after about 3 seconds on purpose.
  await expect(
    page.getByRole('table', { name: 'Sales by category' }),
  ).toBeVisible();
});
