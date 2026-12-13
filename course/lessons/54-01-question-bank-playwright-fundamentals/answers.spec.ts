import { test, expect, chromium } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

const admin = {
  email: 'admin@orderly.test',
  password: 'orderly123',
};

// Library or Test: the library only drives the browser.
test('library: you launch, you close', async ({ baseURL }) => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(`${baseURL}/login`);
  const title = await page.title();
  console.log(`library: ${title}`);
  expect(title).toContain('Orderly');
  // No runner here: closing is your job.
  await browser.close();
});

// Test gives fixtures, a fresh context, and cleanup.
test('runner: versions in step', async ({ browser }, info) => {
  console.log(`playwright ${info.config.version}`);
  console.log(`node ${process.version}`);
  const name = browser.browserType().name();
  console.log(`${name} ${browser.version()}`);
  expect(info.config.version).toBe('1.66.0');
});

test('context: every test starts clean', async ({ page }) => {
  const cookies = await page.context().cookies();
  console.log(`cookies at start: ${cookies.length}`);
  expect(cookies).toEqual([]);
  await page.goto('/customers');
  await expect(page).toHaveURL(/\/login/);
});

test('timeouts: test and expect', async ({ page }, info) => {
  console.log(`test timeout: ${info.timeout} ms`);
  await page.goto('/login');
  // Nothing has this text: the assertion gives up.
  const failure = await expect(page.getByText('No such text'))
    .toBeVisible()
    .then(() => 'passed', (e: Error) => e.message);
  const lines = failure.split('\n');
  console.log(lines.find((l) => l.startsWith('Timeout')));
});

// Old habits, new answers: fill and a web-first assertion.
test('modern: fill, then assert', async ({ page }) => {
  await signIn(page, admin);
  await page.goto('/customers');
  await page.getByLabel('Search customers').fill('Abbot');
  const table = page.getByRole('table', { name: 'Customers' });
  await expect(table.getByRole('rowheader')).toHaveCount(5);
});
