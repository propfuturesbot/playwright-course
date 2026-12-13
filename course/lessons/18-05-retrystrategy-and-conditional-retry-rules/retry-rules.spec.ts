import { test, expect } from '@playwright/test';

test('the server answers 503 twice', async ({ page }, testInfo) => {
  await page.goto('/playground/locators');
  // PLANTED for this lecture: Orderly's fail switch answers
  // 503 on the first two attempts, like a server restarting.
  const headers: Record<string, string> =
    testInfo.retry < 2 ? { 'x-orderly-fail': '503' } : {};
  const response = await page.request.get('/api/health', {
    headers,
  });
  await expect(response).toBeOK();
});

test('a real bug fails every time', async ({ page }) => {
  await page.goto('/playground/locators');
  // PLANTED for this lecture: a wrong title stands in for a bug.
  await expect(page).toHaveTitle(/Wrong title/, {
    timeout: 1_000,
  });
});

test('the locators page opens', async ({ page }) => {
  await page.goto('/playground/locators');
  await expect(page).toHaveTitle(/Locators practice/);
});
