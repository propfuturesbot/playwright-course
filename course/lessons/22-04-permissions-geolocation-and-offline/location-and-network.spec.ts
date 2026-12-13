import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.use({
  geolocation: { latitude: 52.52, longitude: 13.405 },
  permissions: ['geolocation'],
});

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/dashboard');
  await expect(
    page.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});

// Asks the browser for its location, as a page script would.
function whereAmI(page: Page): Promise<string> {
  return page.evaluate(
    () =>
      new Promise<string>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
          ({ coords }) =>
            resolve(`${coords.latitude},${coords.longitude}`),
          reject,
        );
      }),
  );
}

test('the browser is in Berlin, then Lisbon', async ({
  page,
  context,
}) => {
  expect(await whereAmI(page)).toBe('52.52,13.405');

  await context.setGeolocation({
    latitude: 38.7223,
    longitude: -9.1393,
  });
  expect(await whereAmI(page)).toBe('38.7223,-9.1393');
});

// What the page sees when it asks about a permission.
function permission(page: Page, name: PermissionName) {
  return page.evaluate(
    async (n) => (await navigator.permissions.query({ name: n }))
      .state,
    name,
  );
}

test('grant for one origin, then clear', async ({
  page,
  context,
}) => {
  // Headless Chromium says no until you grant it.
  expect(await permission(page, 'notifications')).toBe('denied');

  await context.grantPermissions(['notifications'], {
    origin: 'http://localhost:4100',
  });
  expect(await permission(page, 'notifications')).toBe('granted');

  await context.clearPermissions();
  expect(await permission(page, 'geolocation')).toBe('prompt');
});

test('offline: the customer list cannot load', async ({
  page,
  context,
}) => {
  await context.setOffline(true);
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: 'Customers' })
    .click();
  const failed = page.getByRole('alert').filter({
    hasText: 'Customers failed to load',
  });
  await expect(failed).toBeVisible();
  await context.setOffline(false);
  await failed.getByRole('button', { name: 'Try again' }).click();
  await expect(
    page.getByRole('heading', { name: 'Customers' }),
  ).toBeVisible();
  await expect(page.getByText('Showing 1 to 10 of 60 customers'))
    .toBeVisible();
});
