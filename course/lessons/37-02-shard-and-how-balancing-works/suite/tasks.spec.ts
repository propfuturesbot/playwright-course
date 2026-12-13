import { test, expect } from '@playwright/test';
import { signIn } from '../../_shared/sign-in';
import { createWorkspace } from '../../_shared/workspace';

test('the To do column has three tasks', async ({
  page,
  request,
}) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
  await page.goto('/tasks');
  await expect(page.getByTestId('column-count-todo')).toHaveText(
    '3 tasks',
  );
});

// Skipped statically: shard balancing does not count it.
test.fixme('drag a card to Done', async ({ page }) => {
  await page.goto('/tasks');
  await expect(page.getByTestId('column-count-done')).toHaveText(
    '4 tasks',
  );
});
