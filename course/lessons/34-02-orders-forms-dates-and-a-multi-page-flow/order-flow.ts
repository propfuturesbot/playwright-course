import { test, type Page } from '@playwright/test';

export type NewOrder = {
  customer: string;
  product: string;
  quantity: number;
  dueDay: string; // the calendar button's name
};

// The steps of placing an order in the UI, one report step each.
export class OrderFlow {
  constructor(private readonly page: Page) {}

  async place(order: NewOrder): Promise<void> {
    const page = this.page;
    await test.step('open the order form', async () => {
      await page.goto('/orders/new');
    });
    await test.step('pick the customer', async () => {
      await page
        .getByRole('combobox', { name: 'Customer' })
        .fill(order.customer);
      await page
        .getByRole('option', { name: order.customer })
        .click();
    });
    await test.step('add the line', async () => {
      const line = page.getByRole('group', { name: 'Line 1' });
      await line
        .getByRole('combobox', { name: 'Product' })
        .selectOption(order.product);
      for (let i = 1; i < order.quantity; i++) {
        await line
          .getByRole('button', { name: 'Increase' })
          .click();
      }
    });
    await test.step('choose the due date', async () => {
      await page
        .getByRole('button', { name: 'Open calendar' })
        .click();
      await page
        .getByRole('dialog', { name: 'Choose date' })
        .getByRole('button', { name: order.dueDay })
        .click();
    });
    await test.step('place the order', async () => {
      await page
        .getByRole('button', { name: 'Place order' })
        .click();
      await page
        .getByRole('dialog', { name: 'Place order?' })
        .getByRole('button', { name: 'Place order' })
        .click();
    });
  }
}
