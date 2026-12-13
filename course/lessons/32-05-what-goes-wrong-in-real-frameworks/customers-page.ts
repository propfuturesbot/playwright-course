import type { Page } from '@playwright/test';
import { Filters } from './components/filters';
import { CustomersTable } from './components/customers-table';
import { Pagination } from './components/pagination';

// Not a god object: the page holds three small components,
// each owning its own locators. No base class to climb.
export class CustomersPage {
  readonly filters: Filters;
  readonly table: CustomersTable;
  readonly pagination: Pagination;

  constructor(private readonly page: Page) {
    this.filters = new Filters(
      page.getByRole('search', { name: 'Customer filters' }),
    );
    this.table = new CustomersTable(
      page.getByRole('table', { name: 'Customers' }),
    );
    this.pagination = new Pagination(
      page.getByRole('navigation', { name: 'Pagination' }),
    );
  }

  async goto(): Promise<void> {
    await this.page.goto('/customers');
  }
}
