import type { Locator, Page } from '@playwright/test';

// Page object. Rule: locators and single user actions.
// It never asserts: the test decides what correct means.
export class NewOrderPage {
  readonly customer: Locator;
  readonly product: Locator;
  readonly placeOrder: Locator;
  readonly confirm: Locator;

  constructor(private readonly page: Page) {
    this.customer = page.getByRole('combobox', {
      name: 'Customer',
    });
    this.product = page.getByRole('combobox', { name: 'Product' });
    this.placeOrder = page.getByRole('button', {
      name: 'Place order',
    });
    this.confirm = page
      .getByRole('dialog', { name: 'Place order?' })
      .getByRole('button', { name: 'Place order' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/orders/new');
  }

  async chooseCustomer(name: string): Promise<void> {
    await this.customer.fill(name);
    await this.page.getByRole('option', { name }).click();
  }

  async chooseProduct(label: string): Promise<void> {
    await this.product.selectOption({ label });
  }

  async place(): Promise<void> {
    await this.placeOrder.click();
    await this.confirm.click();
  }
}
