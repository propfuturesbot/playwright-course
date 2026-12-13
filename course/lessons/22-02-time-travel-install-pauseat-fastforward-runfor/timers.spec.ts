import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  // install comes first: before goto and before any clock call.
  await page.clock.install({
    time: new Date('2026-01-15T09:00:00Z'),
  });
});

test('runFor: the 3-second button, tick by tick', async ({
  page,
}) => {
  // Stop the clock. Timers fire only when we say so.
  await page.clock.pauseAt(new Date('2026-01-15T09:00:01Z'));
  await page.goto('/playground/waiting');
  const confirm = page.getByRole('button', {
    name: 'Confirm booking',
  });
  await expect(confirm).toBeDisabled();

  await page.clock.runFor(2000);
  await expect(confirm).toBeDisabled();

  await page.clock.runFor(1000);
  await expect(confirm).toBeEnabled();
});

test('fastForward: the toast is gone at once', async ({
  page,
}) => {
  await page.goto('/playground/dialogs');
  await page.clock.pauseAt(new Date('2026-01-15T10:00:00Z'));

  await page
    .getByRole('button', { name: 'Show success toast' })
    .click();
  const toast = page
    .getByRole('status', { name: 'Notifications' })
    .getByText('Settings saved');
  await expect(toast).toBeVisible();

  // Lid closed for five minutes: due timers fire once.
  await page.clock.fastForward('05:00');
  await expect(toast).toBeHidden();

  // Back to normal time for the rest of the test.
  await page.clock.resume();
});
