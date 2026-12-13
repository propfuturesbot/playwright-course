import type { Locator } from '@playwright/test';

// One area of the page: the search form.
export class Filters {
  readonly search: Locator;

  constructor(readonly root: Locator) {
    this.search = root.getByLabel('Search customers');
  }

  async searchFor(text: string): Promise<void> {
    await this.search.fill(text);
  }
}
