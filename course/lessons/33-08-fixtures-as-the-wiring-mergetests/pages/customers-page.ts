import type { Locator, Page } from '@playwright/test';
import { TableComponent } from '../components/table';
import { FormComponent } from '../components/form';

// The customers list. Every locator is assigned in the
// constructor, never in a field initializer (see notes.md).
export class CustomersPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly newCustomerLink: Locator;
  readonly table: TableComponent;
  readonly filters: FormComponent;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', {
      name: 'Customers',
      level: 1,
    });
    this.newCustomerLink = page.getByRole('link', {
      name: 'New customer',
    });
    this.table = new TableComponent(
      page.getByRole('table', { name: 'Customers' }),
      page.getByRole('navigation', { name: 'Pagination' }),
    );
    this.filters = new FormComponent(
      page.getByRole('search', { name: 'Customer filters' }),
    );
  }

  async goto(): Promise<void> {
    await this.page.goto('/customers');
  }

  async search(text: string): Promise<void> {
    await this.filters.fill({ 'Search customers': text });
  }
}
