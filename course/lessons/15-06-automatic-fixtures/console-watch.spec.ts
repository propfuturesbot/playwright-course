import { test, expect } from './fixtures';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

test('the broken page shows its image result', async ({
  page,
}) => {
  await page.goto('/playground/broken');
  await expect(
    page.getByRole('heading', { name: 'Broken page' }),
  ).toBeVisible();
  await expect(
    page.getByText('Image request: Image failed to load'),
  ).toBeVisible();
});

test('the dashboard opens', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});
