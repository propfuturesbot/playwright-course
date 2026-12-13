import { test, expect } from '@playwright/test';

// Goal: an empty customer list from a mock, while the summary
// (Viewer and DirectoryStats) still comes from the real server.
test('empty customers, everything else real', async ({ page }) => {
  const made = await page.request.post('/api/test/workspaces');
  const { users } = await made.json();
  await page.request.post('/api/auth/login', {
    data: { email: users.viewer.email, password: users.viewer.password },
  });

  await page.route('**/api/graphql', (route) =>
    route.fulfill({
      json: { data: { customers: { total: 0, items: [] } } },
    }),
  );
  await page.goto('/playground/graphql');

  await expect(page.getByText('No customers found.')).toBeVisible();
  await expect(page.getByTestId('gql-stats')).toContainText('60 customers');
  await expect(page.getByTestId('gql-viewer')).toContainText('Casey Viewer');
});
