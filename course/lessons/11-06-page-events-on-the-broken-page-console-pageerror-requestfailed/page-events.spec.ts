import { test, expect } from '@playwright/test';
import type {
  ConsoleMessage,
  Request,
  Response,
} from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test.beforeEach(async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
});

test('hear what the broken page does', async ({ page }) => {
  // Listen first, then open the page.
  const messages: ConsoleMessage[] = [];
  const pageErrors: Error[] = [];
  const failed: Request[] = [];
  const responses: Response[] = [];
  page.on('console', (message) => messages.push(message));
  page.on('pageerror', (error) => pageErrors.push(error));
  page.on('requestfailed', (request) => failed.push(request));
  page.on('response', (response) => responses.push(response));

  await page.goto('http://localhost:4100/playground/broken');

  // The uncaught error comes one second after load.
  await expect.poll(() => pageErrors.length).toBe(1);
  expect(pageErrors[0].message).toBe(
    'Orderly broken page: this uncaught error is intentional.',
  );

  const texts = messages.map((message) => message.text());
  expect(texts).toContain(
    'Orderly broken page: this console error is intentional.',
  );
  expect(texts).toContain(
    'Orderly broken page: this console warning is intentional.',
  );

  // A 404 or a 500 is still an answer, so not 'requestfailed'.
  const bad = responses
    .filter((response) => response.status() >= 400)
    .map((response) => response.status());
  expect(bad.sort()).toEqual([404, 500]);
  expect(failed).toEqual([]);
});

test('the dashboard stays quiet', async ({ page }) => {
  const heard: string[] = [];
  page.on('pageerror', (error) => heard.push(error.message));
  page.on('console', (message) => heard.push(message.text()));

  await page.goto('http://localhost:4100/dashboard');
  await expect(
    page.getByRole('table', { name: 'Sales by category' }),
  ).toBeVisible();

  expect(heard).toEqual([]);
});

test('once, off, and asking afterwards', async ({ page }) => {
  const first: string[] = [];
  page.once('console', (message) => first.push(message.text()));

  const all: string[] = [];
  const collect = (message: ConsoleMessage) => {
    all.push(message.text());
  };
  page.on('console', collect);
  page.off('console', collect);

  await page.goto('http://localhost:4100/playground/broken');
  await expect.poll(() => first).toHaveLength(1);
  expect(all).toEqual([]);

  // Pull style: ask the page for what it has seen so far.
  const messages = await page.consoleMessages();
  expect(messages.length).toBeGreaterThan(0);
  await expect
    .poll(async () => (await page.pageErrors()).length)
    .toBe(1);
});
