import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// The lab 3 test, after the fix the agent proposed from the
// trace: pin "today" before the page counts the days.
test('ORD-1033 is due in 3 days', async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);

  await page.clock.setFixedTime(new Date('2026-01-15T10:00:00Z'));
  await page.goto('/orders');

  const row = page.getByRole('row', { name: /ORD-1033/ });
  await expect(
    row.getByRole('cell', { name: 'Due in 3 days' }),
  ).toBeVisible();
});
