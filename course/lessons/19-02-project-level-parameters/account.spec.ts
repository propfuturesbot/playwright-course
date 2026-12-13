import { test, expect } from './role-test';

test('the account menu names my role', async ({
  page,
  role,
}) => {
  await page.goto('/dashboard');
  await page.getByRole('button', { name: 'Account' }).click();

  await expect(page.getByText(`Role: ${role}`)).toBeVisible();
});
