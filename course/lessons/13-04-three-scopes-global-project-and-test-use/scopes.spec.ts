import { test, expect } from '@playwright/test';

// The language this project's use should give the browser.
const projectLocale: Record<string, string> = {
  english: 'en-US',
  german: 'de-DE',
};

test('the browser speaks the project language', async ({
  page,
}, testInfo) => {
  const expected = projectLocale[testInfo.project.name];
  test.skip(!expected, 'Run it with scopes.config.ts');

  const response = await page.goto('/login');
  const header = await response!.request().headerValue(
    'accept-language',
  );
  const language = await page.evaluate(() => navigator.language);
  console.log(`${testInfo.project.name}: ${language}, ${header}`);

  expect(language).toBe(expected);
  expect(header).toBe(expected);
});

test.describe('right-to-left customers', () => {
  // test.use wins over the project and the global use.
  test.use({ locale: 'ar-EG' });

  test('test.use sets Arabic', async ({ page }, testInfo) => {
    const response = await page.goto('/login');
    const header = await response!.request().headerValue(
      'accept-language',
    );
    const language = await page.evaluate(() => navigator.language);
    console.log(`${testInfo.project.name}: ${language}, ${header}`);

    expect(language).toBe('ar-EG');
    expect(header).toBe('ar-EG');
  });
});

test.describe('a second Orderly', () => {
  test.use({ baseURL: 'http://localhost:4101' });

  test.describe('back to the config', () => {
    // undefined resets the option to the config value.
    test.use({ baseURL: undefined });

    test('baseURL is the config value again', async ({
      page,
      baseURL,
    }) => {
      expect(baseURL).toBe('http://localhost:4100');
      await page.goto('/login');
      await expect(
        page.getByRole('heading', { name: 'Sign in' }),
      ).toBeVisible();
    });
  });
});
