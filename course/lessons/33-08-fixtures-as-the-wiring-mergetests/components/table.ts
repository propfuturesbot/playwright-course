import type { Locator } from '@playwright/test';

// A data table anywhere in the app. Every locator starts from
// the table's own root, so two tables on a page never mix.
export class TableComponent {
  readonly root: Locator;
  readonly rows: Locator;
  readonly headers: Locator;
  readonly pager: Locator;

  // `pager` is the table's pagination bar, outside the table.
  constructor(root: Locator, pager: Locator) {
    this.root = root;
    this.rows = root.getByRole('row');
    this.headers = root.getByRole('columnheader');
    this.pager = pager;
  }

  // The row whose row header (the first named cell) is `name`.
  row(name: string): Locator {
    return this.rows.filter({
      has: this.root.page().getByRole('rowheader', {
        name,
        exact: true,
      }),
    });
  }

  // One cell of a row, found by the column's header text.
  async cell(rowName: string, column: string): Promise<Locator> {
    const titles = await this.headers.allInnerTexts();
    const index = titles.findIndex((t) => t.trim() === column);
    if (index === -1) throw new Error(`No column "${column}"`);
    const row = this.row(rowName);
    return row
      .getByRole('cell')
      .or(row.getByRole('rowheader'))
      .nth(index);
  }

  header(column: string): Locator {
    return this.headers.filter({ hasText: column });
  }

  async sortBy(column: string): Promise<void> {
    await this.header(column)
      .getByRole('button', { name: column })
      .click();
  }

  async nextPage(): Promise<void> {
    await this.pager.getByRole('button', { name: 'Next' }).click();
  }
}
