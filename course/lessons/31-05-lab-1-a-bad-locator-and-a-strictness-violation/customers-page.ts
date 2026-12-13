import type { Locator, Page } from '@playwright/test';

// The page object for /customers. Every locator is built
// from a role first, and scoped to the table where it lives.
export class CustomersPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly newCustomer: Locator;
  readonly table: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', {
      name: 'Customers',
    });
    this.newCustomer = page.getByRole('link', {
      name: 'New customer',
    });
    this.table = page.getByRole('table', { name: 'Customers' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/customers');
  }

  // One row, picked by the customer's name, then its button.
  actionsFor(name: string): Locator {
    return this.table
      .getByRole('row')
      .filter({ hasText: name })
      .getByRole('button', { name: /^Actions for/ });
  }
}
