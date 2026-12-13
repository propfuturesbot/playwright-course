import type { Locator, Page } from '@playwright/test';

// Page object for Orderly's /customers page.
export class CustomersPage {
  readonly heading: Locator = this.page.getByRole('heading', {
    name: 'Customers',
    level: 1,
  });
  readonly search: Locator = this.page.getByLabel('Search customers');

  constructor(private readonly page: Page) {}

  async goto(): Promise<void> {
    await this.page.goto('/customers');
  }
}
