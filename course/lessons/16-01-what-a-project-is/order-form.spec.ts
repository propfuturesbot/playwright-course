import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

test('the order form opens', async ({ page }, testInfo) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/orders/new');

  await expect(page.getByLabel('Due date')).toBeVisible();

  const language = await page.evaluate(() => navigator.language);
  const { width } = page.viewportSize()!;
  console.log(
    `${testInfo.project.name}: ${width}px wide, ${language}`,
  );
});
