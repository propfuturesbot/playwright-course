import { test, expect } from '@playwright/test';
import { stateFile } from './state-file';

test.describe('with the saved state', () => {
  test.use({ storageState: stateFile });

  test('starts signed in, holding the passkey', async ({
    page,
    context,
  }) => {
    await page.goto('/dashboard');
    await expect(
      page.getByRole('heading', { name: 'Dashboard' }),
    ).toBeVisible();
    expect(await context.credentials.get()).toHaveLength(1);
  });
});

test('signs in again with the restored passkey', async ({
  page,
  context,
}) => {
  await context.setStorageState(stateFile);
  // Only the passkey this time, not the session.
  await context.clearCookies();

  await page.goto('/login/passkey');
  // IndexedDB came back too.
  await expect(page.getByTestId('last-passkey')).toContainText(
    '@orderly.test',
  );
  await page.getByRole('button', { name: 'Use a passkey' }).click();
  await page.waitForURL('**/dashboard');
});
