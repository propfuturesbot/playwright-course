import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// Only the smoke set runs against a preview: quick, and safe,
// because each test makes its own workspace.
test('the app answers and says its version', {
  tag: '@smoke',
}, async ({ request, baseURL }) => {
  const response = await request.get('/api/version');
  await expect(response).toBeOK();
  const { version } = await response.json();
  test.info().annotations.push({
    type: 'tested',
    description: `${baseURL}, Orderly ${version}`,
  });
});

test('a user can sign in and see the dashboard', {
  tag: '@smoke',
}, async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
  await page.goto('/dashboard');
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});

test('the full order list', async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
  await page.goto('/orders');
  await expect(
    page.getByRole('table', { name: 'Orders' }).getByRole('row'),
  ).not.toHaveCount(0);
});
