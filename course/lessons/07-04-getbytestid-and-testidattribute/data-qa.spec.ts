import { test, expect } from '@playwright/test';

// For every test in this file, getByTestId reads data-qa.
// In playwright.config.ts the same line goes under use.
test.use({ testIdAttribute: 'data-qa' });

test('getByTestId with a custom attribute', async ({ page }) => {
  await page.goto('http://localhost:4100/playground/locators');

  await page.getByTestId('choose-team').click();

  await expect(page.getByTestId('plan-result')).toHaveText(
    'Team plan chosen',
  );
});
