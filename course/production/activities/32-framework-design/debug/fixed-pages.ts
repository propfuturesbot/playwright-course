import type { Locator, Page } from '@playwright/test';

// Page object for Orderly's /playground/waiting page.
// It holds locators and actions; it does not wait or judge.
export class WaitingPage {
  readonly courierArrived: Locator;

  constructor(private readonly page: Page) {
    this.courierArrived = page
      .getByRole('region', { name: 'Appears after 1 to 4 seconds' })
      .getByText('The courier has arrived');
  }

  async goto(): Promise<void> {
    await this.page.goto('/playground/waiting');
  }
}
