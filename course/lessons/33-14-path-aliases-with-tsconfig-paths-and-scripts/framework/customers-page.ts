import type { Locator, Page } from '@playwright/test';

export class CustomersPage {
  readonly table: Locator;

  constructor(private readonly page: Page) {
    this.table = page.getByRole('table', { name: 'Customers' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/customers');
  }
}
