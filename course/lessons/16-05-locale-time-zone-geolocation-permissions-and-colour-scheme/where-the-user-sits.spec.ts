import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

// Asks the browser for its position, or for the error.
function askForPosition(page: Page) {
  return page.evaluate(
    () =>
      new Promise<string>((resolve) => {
        navigator.geolocation.getCurrentPosition(
          (p) => resolve(`${p.coords.latitude}`),
          (error) => resolve(`error: ${error.message}`),
        );
      }),
  );
}

test.describe('a German user', () => {
  test.use({ locale: 'de-DE', timezoneId: 'Europe/Berlin' });

  test('the browser speaks German', async ({ page }) => {
    await signIn(page, {
      email: 'admin@orderly.test',
      password: 'orderly123',
    });
    await page.goto('/dashboard');

    expect(await page.evaluate(() => navigator.language)).toBe(
      'de-DE',
    );
    const zone = await page.evaluate(
      () => Intl.DateTimeFormat().resolvedOptions().timeZone,
    );
    expect(zone).toBe('Europe/Berlin');
    // The test code itself still runs in the machine's zone.
    console.log(
      'Node:',
      Intl.DateTimeFormat().resolvedOptions().timeZone,
    );

    // Orderly formats dates in en-US and UTC on purpose.
    await expect(
      page.getByText('As of Jan 15, 2026'),
    ).toBeVisible();
  });
});

test.describe('near a warehouse', () => {
  test.use({
    geolocation: { latitude: 52.52, longitude: 13.405 },
    permissions: ['geolocation'],
  });

  test('the page gets the position', async ({ page }) => {
    await page.goto('/');
    expect(await askForPosition(page)).toBe('52.52');
  });
});

test.describe('a position without the permission', () => {
  test.use({ geolocation: { latitude: 52.52, longitude: 13.405 } });

  test('the page is refused', async ({ page }) => {
    await page.goto('/');
    expect(await askForPosition(page)).toBe(
      'error: User denied Geolocation',
    );
  });
});

test.describe('dark and calm', () => {
  test.use({ colorScheme: 'dark', reducedMotion: 'reduce' });

  test('the store follows the system theme', async ({ page }) => {
    await page.goto('/');
    // "System theme" is the default choice in the store header.
    await expect(
      page.getByRole('radio', { name: 'System theme' }),
    ).toBeChecked();
    await expect(page.locator('body')).toHaveCSS(
      'background-color',
      'rgb(9, 9, 11)',
    );
    const calm = await page.evaluate(
      () => matchMedia('(prefers-reduced-motion: reduce)').matches,
    );
    expect(calm).toBe(true);
  });
});
