import { test, expect } from '@playwright/test';

// One retry for this file. By default there are none.
test.describe.configure({ retries: 1 });

test.beforeAll(() => {
  // Runs once per worker process, so again after a failure.
  console.log(`beforeAll in worker pid ${process.pid}`);
});

test.beforeEach(async ({ page }, testInfo) => {
  console.log(
    `${testInfo.title}, attempt ${testInfo.retry + 1},` +
      ` pid ${process.pid}`,
  );
  await page.goto('/playground/locators');
});

test('one', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 1 }))
    .toBeVisible();
});

test('two', async ({ page }) => {
  await expect(page).toHaveURL(/locators/);
});

test('three', async ({ page }, testInfo) => {
  // PLANTED for this lecture: the first attempt fails.
  const title =
    testInfo.retry === 0 ? /Wrong title/ : /Locators practice/;
  await expect(page).toHaveTitle(title, { timeout: 1_000 });
});

test('four', async ({ page }) => {
  await expect(page.getByRole('main')).toBeVisible();
});

test('five', async ({ page }) => {
  await expect(page).toHaveURL(/playground/);
});
