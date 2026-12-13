import { expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';

// A confirm dialog. The wait lives here: an action returns only
// when the dialog has really closed.
export class ConfirmModal {
  readonly root: Locator;

  constructor(page: Page, title: string) {
    this.root = page.getByRole('dialog', { name: title });
  }

  async confirm(button: string): Promise<void> {
    await this.root.getByRole('button', { name: button }).click();
    await expect(this.root).toBeHidden();
  }

  async cancel(button = 'Cancel'): Promise<void> {
    await this.root.getByRole('button', { name: button }).click();
    await expect(this.root).toBeHidden();
  }
}
