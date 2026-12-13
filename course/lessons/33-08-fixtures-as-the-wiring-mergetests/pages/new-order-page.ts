import type { Locator, Page } from '@playwright/test';
import { ConfirmModal } from '../components/modal';

export class NewOrderPage {
  readonly page: Page;
  readonly customer: Locator;
  readonly product: Locator;
  readonly placeOrder: Locator;
  readonly confirm: ConfirmModal;

  constructor(page: Page) {
    this.page = page;
    this.customer = page.getByRole('combobox', {
      name: 'Customer',
    });
    this.product = page.getByLabel('Product');
    this.placeOrder = page.getByRole('button', {
      name: 'Place order',
    });
    this.confirm = new ConfirmModal(page, 'Place order?');
  }

  async goto(): Promise<void> {
    await this.page.goto('/orders/new');
  }

  async place(customerName: string, productId: string) {
    await this.customer.fill(customerName);
    await this.page
      .getByRole('option', { name: customerName })
      .click();
    await this.product.selectOption(productId);
    await this.placeOrder.click();
    await this.confirm.confirm('Place order');
  }
}
