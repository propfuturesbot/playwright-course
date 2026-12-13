import type { Locator, Page } from '@playwright/test';

// One agreed place for the customers page. A redesign is
// fixed here, once, and every test that uses it follows.
export class CustomersPage {
  readonly search: Locator;
  readonly table: Locator;

  constructor(private readonly page: Page) {
    this.search = page.getByLabel('Search customers');
    this.table = page.getByRole('table', { name: 'Customers' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/customers');
  }

  row(name: string): Locator {
    return this.table.getByRole('row').filter({ hasText: name });
  }
}
