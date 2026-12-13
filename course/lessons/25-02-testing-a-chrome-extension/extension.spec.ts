import { test, expect } from './fixtures';

test('the popup opens', async ({ page, extensionId }) => {
  await page.goto(`chrome-extension://${extensionId}/popup.html`);
  await expect(
    page.getByRole('heading', { name: 'Orderly helper' }),
  ).toBeVisible();
});

test('the service worker is running', async ({
  context,
  extensionId,
}) => {
  // The extensionId fixture has already waited for the worker.
  const [worker] = context.serviceWorkers();
  expect(worker.url()).toContain(extensionId);
  expect(worker.url()).toContain('background.js');
  const ready = await worker.evaluate(
    () => 'helperReady' in globalThis,
  );
  expect(ready).toBe(true);
});

test('the popup link opens Orderly', async ({
  page,
  context,
  extensionId,
}) => {
  await page.goto(`chrome-extension://${extensionId}/popup.html`);
  const pagePromise = context.waitForEvent('page');
  await page.getByRole('link', { name: 'Open orders' }).click();
  const orderly = await pagePromise;

  // Not signed in yet, so Orderly asks for a sign-in first.
  await expect(
    orderly.getByRole('heading', { name: 'Sign in' }),
  ).toBeVisible();
});
