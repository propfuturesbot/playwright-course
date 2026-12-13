import type { Locator, Page } from '@playwright/test';

export class OrderFormPage {
  readonly page: Page;
  readonly customer: Locator;
  readonly product: Locator;
  readonly placeOrder: Locator;
  readonly confirm: Locator;

  // Assigned in the constructor: Playwright 1.65 turned on
  // useDefineForClassFields, so field initialisers that read
  // this.page would run before page is set.
  constructor(page: Page) {
    this.page = page;
    this.customer = page.getByRole('combobox', {
      name: 'Customer',
    });
    this.product = page.getByRole('combobox', {
      name: 'Product',
    });
    this.placeOrder = page.getByRole('button', {
      name: 'Place order',
    });
    this.confirm = page
      .getByRole('dialog', { name: 'Place order?' })
      .getByRole('button', { name: 'Place order' });
  }

  async open(): Promise<void> {
    await this.page.goto('/orders/new');
  }

  async chooseCustomer(name: string): Promise<void> {
    await this.customer.fill(name);
    await this.page.getByRole('option', { name }).click();
  }

  async place(customer: string, product: string) {
    await this.chooseCustomer(customer);
    await this.product.selectOption({ label: product });
    await this.placeOrder.click();
    await this.confirm.click();
  }
}
