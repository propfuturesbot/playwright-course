import { test, expect } from './api-fixtures';

test('a worker account from the API', async ({ page }) => {
  await page.goto('/dashboard');
  await page.getByRole('button', { name: 'Account' }).click();

  await expect(page.getByText('Role: manager')).toBeVisible();
  await expect(page.getByTestId('workspace-name')).not.toHaveText(
    'Demo Company',
  );
});
