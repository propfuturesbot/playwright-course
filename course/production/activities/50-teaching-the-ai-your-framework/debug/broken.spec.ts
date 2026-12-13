import { test, expect } from '@playwright/test';

// Written by an agent in a session with no AGENTS.md loaded.
// Prompt: "Add a test that a viewer cannot delete a customer."
test('a viewer cannot delete a customer', async ({ page }) => {
  const res = await page.request.post('/api/test/workspaces');
  const { email, password } = (await res.json()).users.viewer;
  await page.request.post('/api/auth/login', { data: { email, password } });
  await page.goto('/customers/cus_001');
  await expect(
    page.getByRole('heading', { name: 'Avery Abbot', level: 1 }),
  ).toBeVisible();

  // A viewer must not be offered the delete button.
  await expect(
    page.getByRole('button', { name: 'Delete customer' }),
  ).toBeHidden();
});
