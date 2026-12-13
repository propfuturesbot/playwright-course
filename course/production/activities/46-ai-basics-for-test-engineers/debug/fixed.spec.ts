import { test, expect, type Page } from '@playwright/test';

// Copied from the lesson helpers: a fresh workspace, signed in.
async function signInFresh(page: Page) {
  const res = await page.request.post('/api/test/workspaces');
  const { users } = await res.json();
  await page.request.post('/api/auth/login', {
    data: { email: users.admin.email, password: users.admin.password },
  });
}

// Reviewed: no sleep; wait for the app's own signal.
test('the sales report finishes loading', async ({ page }) => {
  await signInFresh(page);
  await page.goto('/dashboard');

  await expect(page.getByTestId('report-status')).toHaveText(
    'Report status: Ready',
    { timeout: 10_000 },
  );
  await expect(
    page.getByRole('table', { name: 'Sales by category' }),
  ).toBeVisible();
});
