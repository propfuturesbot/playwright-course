import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// The tests carry only light metadata: a case ID in the title,
// a tag and an issue link. No calls to any tool from here.
test.beforeEach(async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
});

test('C101 orders table lists the seeded orders', {
  tag: '@orders',
}, async ({ page }) => {
  await page.goto('/orders');
  await expect(
    page.getByRole('link', { name: 'ORD-1040' }),
  ).toBeVisible();
});

test('C102 dashboard shows 16 open orders', {
  tag: '@orders',
  annotation: {
    type: 'issue',
    description:
      'https://orderly-course.atlassian.net/browse/ORD-12',
  },
}, async ({ page }) => {
  await page.goto('/dashboard');
  await expect(
    page.getByRole('group', { name: 'Open orders' }),
  ).toContainText('16');
});
