import type { Locator } from '@playwright/test';

// One area of the page: the table and its rows.
export class CustomersTable {
  constructor(readonly root: Locator) {}

  row(name: string): Locator {
    return this.root.getByRole('row').filter({ hasText: name });
  }
}
