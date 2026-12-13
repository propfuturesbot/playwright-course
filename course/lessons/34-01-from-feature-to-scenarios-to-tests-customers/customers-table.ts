import { expect, type Locator, type Page } from '@playwright/test';

// The customers table and the filters above it.
export class CustomersTable {
  readonly search: Locator;
  readonly table: Locator;
  readonly rowCount: Locator;

  constructor(private readonly page: Page) {
    this.search = page.getByRole('searchbox', {
      name: 'Search customers',
    });
    this.table = page.getByRole('table', { name: 'Customers' });
    this.rowCount = page.getByText(/^Showing \d+ to \d+ of/);
  }

  async open(): Promise<void> {
    await this.page.goto('/customers');
  }

  header(name: string): Locator {
    return this.table.getByRole('columnheader', { name });
  }

  // Click a header's sort button and wait until the header shows
  // the new order, so a second click reads the new state.
  async sortBy(name: string): Promise<void> {
    const header = this.header(name);
    const before = await header.getAttribute('aria-sort');
    await header.getByRole('button', { name }).click();
    await expect(header).not.toHaveAttribute(
      'aria-sort',
      before ?? '',
    );
  }

  row(name: string): Locator {
    return this.table
      .getByRole('row')
      .filter({ has: this.page.getByRole('link', { name }) });
  }

  firstName(): Locator {
    return this.table.getByRole('rowheader').first();
  }

  async select(name: string): Promise<void> {
    await this.row(name)
      .getByRole('checkbox', { name: `Select ${name}` })
      .check();
  }

  async openActions(name: string): Promise<void> {
    await this.row(name)
      .getByRole('button', { name: `Actions for ${name}` })
      .click();
  }
}
