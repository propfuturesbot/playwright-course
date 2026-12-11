import { test, expect } from '@playwright/test';

// An inherited spec. It passes, but every locator below is a
// form the docs advise against. Read it; do not copy it.
test('legacy selectors on the locators page', async ({ page }) => {
  await page.goto('http://localhost:4100/playground/locators');

  // A CSS chain that follows the page structure.
  await page
    .locator('#billing-title ~ .button-row > button:nth-child(2)')
    .click();
  await expect(page.locator('text=Saved billing address'))
    .toBeVisible();

  // XPath.
  await page
    .locator('//h3[text()="Shipping address"]/../div/button[1]')
    .click();
  await expect(page.locator('text=Editing shipping address'))
    .toBeVisible();

  // The legacy text= locator.
  await page.locator('text=Send feedback').click();

  // :has-text() and >> chaining.
  await page.locator('li:has-text("Desk lamp") >> button').click();
  await expect(page.locator('text=/Cart: 1 item/')).toBeVisible();

  // :nth-match(), one-based: the fourth View button.
  await page.locator(':nth-match(:text("View"), 4)').click();
  await expect(page.locator('text=Viewing Team South: Closed'))
    .toBeVisible();

  // A layout selector (deprecated).
  await page.locator('button:near(:text("Team plan"))').click();
  await expect(page.locator('text=Team plan chosen'))
    .toBeVisible();
});
