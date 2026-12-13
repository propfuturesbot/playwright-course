import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';

// Three values from Orderly, each in a labelled jar.
const customerName: string = 'Avery Abbot';
const isActive: boolean = true;
const orderTotal: number = 852;

// Inferred: TypeScript sees a string without the label.
const orderNumber = 'ORD-1039';

test('typed values match the real pages', async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });

  // `let`, because this value changes below.
  let path = '/customers';
  await page.goto(path);
  const row = page.getByRole('row', { name: customerName });
  await expect(row).toContainText(isActive ? 'Active' : 'Lead');

  path = '/orders';
  await page.goto(path);
  await expect(
    page.getByRole('row', { name: orderNumber }),
  ).toContainText(`$${orderTotal.toFixed(2)}`);
});
