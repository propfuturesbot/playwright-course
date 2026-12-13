import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

// Writes one storage state file per role for the --isolated
// agents. The files hold session cookies: never commit them.
for (const role of ['admin', 'viewer'] as const) {
  test(`save the ${role} session for an agent`, async ({
    page,
  }) => {
    await signIn(page, {
      email: `${role}@orderly.test`,
      password: 'orderly123',
    });
    await page.goto('/dashboard');
    await page.getByRole('button', { name: 'Account' }).click();
    await expect(page.getByText(`Role: ${role}`)).toBeVisible();

    await page.context().storageState({
      path: `playwright/.auth/mcp-${role}.json`,
    });
  });
}
