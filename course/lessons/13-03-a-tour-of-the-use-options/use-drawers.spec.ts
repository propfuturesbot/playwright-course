import { test, expect } from '@playwright/test';

// Options from the emulation and network drawers.
test.use({
  // Emulation: what the browser says about its world.
  locale: 'de-DE',
  viewport: { width: 1024, height: 700 },
  // Network: what every request carries.
  extraHTTPHeaders: { 'x-orderly-suite': 'course' },
});

test('the drawers reach the page', async ({
  page,
  baseURL,
}) => {
  // Basic: page.goto('/login') resolves against baseURL.
  console.log(`basic: baseURL is ${baseURL}`);
  const response = await page.goto('/login');

  const language = await page.evaluate(() => navigator.language);
  console.log(`emulation: ${language}`, page.viewportSize());
  expect(language).toBe('de-DE');
  expect(page.viewportSize()).toEqual({ width: 1024, height: 700 });

  const header = await response!
    .request()
    .headerValue('x-orderly-suite');
  console.log(`network: x-orderly-suite is ${header}`);
  expect(header).toBe('course');
});

test('the other drawer: timeouts and headless', async ({
  actionTimeout,
  navigationTimeout,
  headless,
}) => {
  console.log(`other: action ${actionTimeout}, ` +
    `navigation ${navigationTimeout}, headless ${headless}`);
  // 0 means no timeout of their own.
  expect(actionTimeout).toBe(0);
  expect(navigationTimeout).toBe(0);
});

test('a context from the browser fixture inherits use', async ({
  browser,
}) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto('/login');

  const language = await page.evaluate(() => navigator.language);
  console.log(`own context: ${language}`, page.viewportSize());
  expect(language).toBe('de-DE');
  await context.close();
});
