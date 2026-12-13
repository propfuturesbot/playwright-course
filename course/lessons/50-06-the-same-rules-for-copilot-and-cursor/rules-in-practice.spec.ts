import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// The answer both tools should give to "write a test that a
// manager can open a customer": the rules of AGENTS.md applied.
test('a manager opens a customer', async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.manager);

  await page.goto('/customers');
  await page.getByRole('link', { name: 'Avery Abbot' }).click();

  await expect(
    page.getByRole('heading', { name: 'Avery Abbot', level: 1 }),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/customers\/cus_001$/);
});
