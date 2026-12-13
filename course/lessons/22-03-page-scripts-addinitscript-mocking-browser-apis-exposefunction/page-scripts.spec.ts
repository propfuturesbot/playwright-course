import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

type Recorder = { recordCopy(text: string): Promise<void> };

const copies: string[] = [];

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  copies.length = 0;
  // A phone line from the page to the test.
  await page.exposeFunction('recordCopy', (text: string) => {
    copies.push(text);
  });
});

test('the page believes copying is blocked', async ({ page }) => {
  // Runs before Orderly's own scripts, on every navigation.
  await page.addInitScript((reason) => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: () => Promise.reject(new Error(reason)),
      },
    });
  }, 'Blocked by policy');

  await page.goto('/customers/cus_001');
  await page.getByRole('button', { name: 'Copy email' }).click();
  await expect(
    page.getByRole('status', { name: 'Notifications' }),
  ).toContainText('Copying is not allowed in this browser.');
});

test('every copy is recorded in the test', async ({ page }) => {
  await page.addInitScript(() => {
    const recorder = window as unknown as Recorder;
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: (text: string) => recorder.recordCopy(text),
      },
    });
  });

  await page.goto('/customers/cus_001');
  await page.getByRole('button', { name: 'Copy email' }).click();
  await expect(
    page.getByRole('status', { name: 'Notifications' }),
  ).toContainText('Email copied');

  // page.evaluate takes one argument from the test.
  await page.evaluate(
    (text) => navigator.clipboard.writeText(text),
    'hello from the test',
  );
  expect(copies).toEqual([
    'avery.abbot@example.test',
    'hello from the test',
  ]);
});

test('the cookie banner, asked for before load', async ({
  page,
}) => {
  await page.addInitScript((choice) => {
    window.localStorage.setItem('orderly.consent', choice);
  }, 'ask');

  await page.goto('/dashboard');
  await expect(
    page.getByRole('region', { name: 'Cookie consent' }),
  ).toBeVisible();
});
