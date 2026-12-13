import type { Page } from '@playwright/test';

// Page object for Orderly's /playground/waiting page.
export class WaitingPage {
  constructor(private readonly page: Page) {}

  async goto(): Promise<void> {
    await this.page.goto('/playground/waiting');
  }

  // "Give the courier a moment, then tell the test if it came."
  async courierHasArrived(): Promise<boolean> {
    await this.page.waitForTimeout(500);
    return this.page
      .getByRole('region', { name: 'Appears after 1 to 4 seconds' })
      .getByText('The courier has arrived')
      .isVisible();
  }
}
