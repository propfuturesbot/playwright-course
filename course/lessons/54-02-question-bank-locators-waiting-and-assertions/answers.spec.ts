import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

// Locator order, strict mode, narrowing.
test('locators: role first, strict, narrowed', async ({ page }) => {
  await page.goto('/customers');
  const table = page.getByRole('table', { name: 'Customers' });
  const rows = table.getByRole('row');

  // Many rows, one click: Playwright refuses to guess.
  const error = await rows.click({ timeout: 1000 }).catch((e) => e);
  console.log(String(error.message).split('\n')[0]);

  // The fix is a narrower locator, not .first().
  const avery = rows.filter({ hasText: 'Avery Abbot' });
  await expect(avery).toHaveCount(1);
});

// Actionability: the click waits, no sleep needed.
test('waiting: checks before the click', async ({ page }) => {
  await page.goto('/playground/waiting');
  const send = page.getByRole('button', { name: 'Send report' });

  // A trial click runs the checks only; the overlay is still up.
  const early = await send
    .click({ trial: true, timeout: 500 })
    .catch((e) => e);
  const log = String(early.message).split('\n');
  console.log(log.find((l) => l.includes('intercepts')));

  await send.click();
  await expect(page.getByText('Report sent')).toBeVisible();
});

// Web-first assertions, expect.poll and toPass.
test('assertions: retried until true', async ({ page }) => {
  await page.goto('/playground/dialogs');
  await page
    .getByRole('button', { name: 'Show brief toast' })
    .click();
  const toasts = page.getByRole('status', {
    name: 'Notifications',
  });
  await expect(toasts).toContainText('Copied to clipboard');

  // poll: retries one value.
  await expect
    .poll(async () => {
      const res = await page.request.get('/api/health');
      return res.status();
    })
    .toBe(200);

  // toPass: retries a whole block.
  await expect(async () => {
    const res = await page.request.get('/api/health');
    expect(await res.json()).toMatchObject({ status: 'ok' });
  }).toPass();
});

// Visible only, shadow DOM, and an aria snapshot.
test('visible, shadow DOM, aria snapshot', async ({ page }) => {
  await page.goto('/playground/locators');
  const apply = page.getByText('Apply coupon', { exact: true });
  await expect(apply).toHaveCount(2);
  await expect(apply.visible()).toHaveCount(1);

  await page.goto('/playground/shadow');
  await expect(
    page.getByRole('button', { name: 'Add to count' }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Reveal code' }),
  ).toHaveCount(0);

  await page.goto('/customers');
  await expect(page.getByRole('main')).toMatchAriaSnapshot(`
    - heading "Customers" [level=1]
  `);
});
