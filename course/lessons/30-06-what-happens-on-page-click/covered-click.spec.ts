import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/playground/waiting');
});

// A "Loading..." overlay covers the button for 2 seconds.
test('a click waits until nothing covers the button', async ({
  page,
}) => {
  const exercise = page.getByRole('region', {
    name: 'Covered by an overlay for 2 seconds',
  });
  const send = exercise.getByRole('button', {
    name: 'Send report',
  });
  await expect(exercise.getByTestId('cover-overlay')).toBeVisible();

  // Give up after half a second, to read the call log.
  const error = await send
    .click({ timeout: 500 })
    .catch((e: Error) => e);
  console.log(String(error));

  // The real click: no sleep, Playwright keeps retrying.
  await send.click();
  await expect(exercise.getByText('Report sent')).toBeVisible();
});
