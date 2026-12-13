import { expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';

// The app's one toast region. A toast lives about 4 seconds,
// so both checks retry instead of reading the page once.
export class Toast {
  readonly region: Locator;

  constructor(page: Page) {
    this.region = page.getByRole('status', {
      name: 'Notifications',
    });
  }

  message(text: string | RegExp): Locator {
    return this.region.getByText(text);
  }

  async expectShown(text: string | RegExp): Promise<void> {
    await expect(this.message(text)).toBeVisible();
  }

  async expectGone(text: string | RegExp): Promise<void> {
    await expect(this.message(text)).toBeHidden({
      timeout: 10_000,
    });
  }
}
