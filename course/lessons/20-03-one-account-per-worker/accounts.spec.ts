import { test, expect } from './fixtures';

const pages = ['/dashboard', '/customers', '/orders', '/tasks'];

for (const url of pages) {
  test(`signed in on ${url}`, async ({ page }, testInfo) => {
    await page.goto(url);
    await page.getByRole('button', { name: 'Account' }).click();

    const email = page.getByText(/@orderly\.test$/);
    await expect(email).toBeVisible();
    await expect(email).not.toHaveText('admin@orderly.test');

    console.log(
      `worker ${testInfo.parallelIndex}:`,
      await email.textContent(),
    );
  });
}
