import { test, expect, type Page } from '@playwright/test';

// Copied from the lesson helpers: a fresh workspace, signed in.
async function signInFresh(page: Page) {
  const res = await page.request.post('/api/test/workspaces');
  const { users } = await res.json();
  await page.request.post('/api/auth/login', {
    data: { email: users.admin.email, password: users.admin.password },
  });
}

// Written by the coding agent: "the sales report is ready".
test('the sales report finishes loading', async ({ page }) => {
  await signInFresh(page);
  await page.goto('/dashboard');
  await new Promise((done) => setTimeout(done, 3000));

  const status = await page.getByTestId('report-status').textContent();
  expect(status).toBe('Report status: Ready');
  await expect(
    page.getByRole('table', { name: 'Sales by category' }),
  ).toBeVisible();
});
