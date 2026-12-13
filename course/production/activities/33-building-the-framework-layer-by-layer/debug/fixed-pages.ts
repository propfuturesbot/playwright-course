import type { Locator, Page } from '@playwright/test';

// Page object for Orderly's /customers page.
// Every locator is assigned inside the constructor.
export class CustomersPage {
  readonly heading: Locator;
  readonly search: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', {
      name: 'Customers',
      level: 1,
    });
    this.search = page.getByLabel('Search customers');
  }

  async goto(): Promise<void> {
    await this.page.goto('/customers');
  }
}
