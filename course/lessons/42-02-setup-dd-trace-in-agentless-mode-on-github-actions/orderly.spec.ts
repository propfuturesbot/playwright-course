import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// Ordinary Orderly tests. Nothing here knows about Datadog:
// dd-trace, loaded with NODE_OPTIONS, reports them.
test('Orderly answers on /api/health', async ({ request }) => {
  const response = await request.get('/api/health');
  await expect(response).toBeOK();
});

test('a user can sign in and see the dashboard', async ({
  page,
  request,
}) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
  await page.goto('/dashboard');
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});

test('the order list has rows', async ({ page, request }) => {
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
  await page.goto('/orders');
  await expect(
    page.getByRole('table', { name: 'Orders' }).getByRole('row'),
  ).not.toHaveCount(0);
});
