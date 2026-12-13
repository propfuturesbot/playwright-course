import { test, expect } from '@playwright/test';

// Looks shared. Every worker process gets its own copy.
let counter = 0;

for (const n of [1, 2, 3, 4]) {
  test(`test ${n} counts`, async ({ page }, testInfo) => {
    counter++;
    console.log(
      `test ${n}: worker ${testInfo.workerIndex},` +
        ` pid ${process.pid}, counter ${counter}`,
    );

    await page.goto('/playground/locators');
    await expect(page.getByRole('heading', { level: 1 }))
      .toBeVisible();
  });
}
