import type { Locator, Page } from '@playwright/test';

export class CustomersPage {
  readonly page: Page;
  readonly search: Locator;
  readonly names: Locator;

  constructor(page: Page) {
    // Locators are assigned here, after page is set.
    this.page = page;
    this.search = page.getByRole('searchbox', {
      name: 'Search customers',
    });
    this.names = page
      .getByRole('table', { name: 'Customers' })
      .getByRole('rowheader');
  }

  async goto() {
    await this.page.goto('/customers');
  }

  async searchFor(text: string) {
    await this.search.fill(text);
  }
}
