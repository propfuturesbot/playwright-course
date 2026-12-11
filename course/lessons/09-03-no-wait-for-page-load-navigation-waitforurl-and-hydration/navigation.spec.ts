import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test('sign in, then wait for the new address', async ({
  page,
}) => {
  // goto waits for the load event. No other "page loaded" wait.
  await page.goto('http://localhost:4100/login');
  await page.getByLabel('Email').fill('admin@orderly.test');
  await page.getByLabel('Password').fill('orderly123');
  await page.getByRole('button', { name: 'Sign in' }).click();

  // An explicit wait for the address...
  await page.waitForURL('**/dashboard');
  // ...or an assertion on it, which retries the same way.
  await expect(page).toHaveURL('http://localhost:4100/dashboard');
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});

test('a button that ignores clicks until hydrated', async ({
  page,
}) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('http://localhost:4100/playground/waiting');
  const subscribe = page.getByRole('button', { name: 'Subscribe' });

  // A workaround for a hydration bug: wait for the app's own
  // signal. The real fix belongs in the app: keep the button
  // disabled until its click handler is attached.
  await expect(subscribe).toHaveAttribute('data-hydrated', 'true');
  await subscribe.click();

  await expect(
    page.getByText('Subscribed (1 click)'),
  ).toBeVisible();
});
