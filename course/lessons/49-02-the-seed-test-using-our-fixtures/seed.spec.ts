import { test, expect } from './fixtures';

// The seed the planner runs first and the generator copies.
// It imports our fixtures, so every agent starts signed in as
// a manager on a fresh workspace.
test.describe('Test group', () => {
  test('seed', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(
      page.getByRole('heading', { name: 'Dashboard' }),
    ).toBeVisible();
  });
});
