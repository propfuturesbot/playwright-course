import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';

async function signIn(page: Page, user: { email: string; password: string }) {
  await page.request.post('/api/auth/login', { data: user });
}

async function roleShown(page: Page, role: string) {
  await page.goto('/customers');
  await page.getByRole('button', { name: 'Account' }).click();
  await expect(page.getByText(`Role: ${role}`)).toBeVisible();
}

test('admin and viewer, side by side', async ({ page, browser }) => {
  const made = await page.request.post('/api/test/workspaces');
  const { users } = await made.json();

  const adminPage = page;
  const viewerContext = await browser.newContext();
  const viewerPage = await viewerContext.newPage();

  await signIn(adminPage, users.admin);
  await signIn(viewerPage, users.viewer);
  await roleShown(adminPage, 'admin');
  await roleShown(viewerPage, 'viewer');
  await viewerContext.close();
});
