import type { Locator } from '@playwright/test';

// One area of the page: Previous, Next and the page count.
export class Pagination {
  readonly next: Locator;
  readonly indicator: Locator;

  constructor(readonly root: Locator) {
    this.next = root.getByRole('button', { name: 'Next' });
    this.indicator = root.getByText(/^Page \d+ of \d+$/);
  }
}
