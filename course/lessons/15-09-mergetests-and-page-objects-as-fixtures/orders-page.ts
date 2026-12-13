import type { Locator, Page } from '@playwright/test';

export class OrdersPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly newOrder: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Orders' });
    this.newOrder = page.getByRole('link', { name: 'New order' });
  }

  async goto() {
    await this.page.goto('/orders');
  }
}
