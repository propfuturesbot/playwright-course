import type { Locator, Page } from '@playwright/test';

export class CustomerDetailPage {
  readonly page: Page;
  readonly deleteButton: Locator;
  readonly notifications: Locator;

  // Locators are assigned here, not as field initialisers:
  // Playwright 1.65 turned on useDefineForClassFields.
  constructor(page: Page) {
    this.page = page;
    this.deleteButton = page.getByRole('button', {
      name: 'Delete customer',
    });
    this.notifications = page.getByRole('status', {
      name: 'Notifications',
    });
  }

  async open(id: string): Promise<void> {
    await this.page.goto(`/customers/${id}`);
  }

  heading(name: string): Locator {
    return this.page.getByRole('heading', { name, level: 1 });
  }

  // The page asks with a native confirm(); accept it.
  async deleteCustomer(): Promise<void> {
    this.page.once('dialog', (dialog) => dialog.accept());
    await this.deleteButton.click();
  }
}
