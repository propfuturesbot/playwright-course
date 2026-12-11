import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('http://localhost:4100/playground/frames');
});

test('pay inside the payment frame', async ({ page }) => {
  const payment = page.frameLocator('iframe[title="Payment form"]');

  await payment.getByLabel('Name on card').fill('Ada Lane');
  await payment.getByRole('button', { name: 'Pay' }).click();

  await expect(payment.getByRole('status')).toHaveText(
    'Payment sent',
  );
  // The frame told the page around it.
  await expect(
    page.getByText('Payment accepted from Ada Lane'),
  ).toBeVisible();
});

test('a button two frames deep', async ({ page }) => {
  const inner = page
    .frameLocator('iframe[title="Outer frame"]')
    .frameLocator('iframe[title="Inner frame"]');

  await inner
    .getByRole('button', { name: 'Confirm in inner frame' })
    .click();
  await expect(inner.getByRole('status')).toHaveText(
    'Confirmed 1 time',
  );
});

test('no selector: search every frame', async ({ page }) => {
  // Since 1.63: no selector means "any frame on the page".
  const anyFrame = page.frameLocator();

  await anyFrame
    .getByRole('button', { name: 'Confirm in inner frame' })
    .click();
  await expect(
    anyFrame.getByText('Confirmed 1 time'),
  ).toBeVisible();

  // This frame sits inside a shadow root; no selector needed.
  await anyFrame.getByLabel('Delivery note').fill('Leave at door');
  await anyFrame.getByRole('button', { name: 'Save note' }).click();
  await expect(
    anyFrame.getByText('Saved note: Leave at door'),
  ).toBeVisible();
});
