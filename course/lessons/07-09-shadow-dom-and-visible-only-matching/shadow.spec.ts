import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('http://localhost:4100/playground/shadow');
});

test('an open shadow root needs nothing special', async ({
  page,
}) => {
  await page.getByLabel('Step').fill('3');
  await page.getByRole('button', { name: 'Add to count' }).click();

  await expect(page.getByText('Count: 3')).toBeVisible();
  await expect(
    page.getByText('The page heard: count is 3'),
  ).toBeVisible();
});

test('nested shadow roots: still nothing special', async ({
  page,
}) => {
  await page.getByRole('button', { name: '4 stars' }).click();

  await expect(page.getByText('Rated 4 stars')).toBeVisible();
});

test('a closed shadow root cannot be reached', async ({
  page,
}) => {
  // The vault has a "Reveal code" button, but its root is closed.
  await expect(
    page.getByRole('button', { name: 'Reveal code' }),
  ).toHaveCount(0);
  await expect(
    page.getByText('The page heard nothing yet'),
  ).toBeVisible();
});
