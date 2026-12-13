import { test, expect } from '@playwright/test';

test('which Chromium runs this test', async ({
  page,
  browser,
}, testInfo) => {
  await page.goto('/login');

  // The brands the browser reports to the page.
  const brands = await page.evaluate(() =>
    (navigator as Navigator & {
      userAgentData: { brands: { brand: string }[] };
    }).userAgentData.brands.map((b) => b.brand),
  );
  console.log(`${testInfo.project.name}: ${browser.version()}`);
  console.log(`  brands: ${brands.join(', ')}`);

  // Every project without channel 'chromium' (the root config's
  // chromium project too) runs the headless shell, and only the
  // headless shell calls itself HeadlessChrome.
  const shell = testInfo.project.name !== 'new-headless';
  expect(brands.includes('HeadlessChrome')).toBe(shell);
  await expect(
    page.getByRole('heading', { name: 'Sign in' }),
  ).toBeVisible();
});
