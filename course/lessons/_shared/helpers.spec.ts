import { test, expect } from '@playwright/test';
import { signIn } from './sign-in';
import { createWorkspace } from './workspace';

// Proves the two helpers work; it is not a lecture.
for (const role of ['admin', 'manager', 'viewer'] as const) {
  test(`${role} lands in a fresh workspace`, async ({
    page,
    request,
  }) => {
    const users = await createWorkspace(request);
    await signIn(page, users[role]);

    await page.goto('/dashboard');
    await expect(
      page.getByRole('heading', { name: 'Dashboard' }),
    ).toBeVisible();
    await expect(page.getByTestId('workspace-name')).not.toHaveText(
      'Demo Company',
    );
  });
}
