import type { Page } from '@playwright/test';

// Fills the order form and confirms "Place order".
export async function placeOrder(page: Page): Promise<void> {
  await page.goto('/orders/new');
  await page
    .getByRole('combobox', { name: 'Customer' })
    .fill('Avery Abbot');
  await page.getByRole('option', { name: 'Avery Abbot' }).click();
  await page
    .getByRole('combobox', { name: 'Product' })
    .selectOption({ label: 'Notebook A5 ($4.50)' });
  await page.getByRole('button', { name: 'Place order' }).click();
  await page
    .getByRole('dialog', { name: 'Place order?' })
    .getByRole('button', { name: 'Place order' })
    .click();
}
