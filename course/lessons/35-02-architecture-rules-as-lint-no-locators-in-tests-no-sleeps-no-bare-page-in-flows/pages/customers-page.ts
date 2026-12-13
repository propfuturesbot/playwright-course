import type { Locator, Page } from '@playwright/test';

// Pages own the locators. Nothing else may call getBy*.
export class CustomersPage {
  readonly search: Locator;
  readonly rowCount: Locator;

  constructor(private readonly page: Page) {
    this.search = page.getByLabel('Search customers');
    this.rowCount = page.getByText(/^Showing /);
  }

  async open(): Promise<void> {
    await this.page.goto('/customers');
  }

  async searchFor(text: string): Promise<void> {
    await this.search.fill(text);
  }
}
