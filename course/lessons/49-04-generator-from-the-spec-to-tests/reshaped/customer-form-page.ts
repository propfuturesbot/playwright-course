import type { Locator, Page } from '@playwright/test';

// Locators are assigned in the constructor, not as field
// initialisers (the 1.65 useDefineForClassFields change).
export class CustomerFormPage {
  readonly page: Page;
  readonly name: Locator;
  readonly email: Locator;
  readonly save: Locator;

  constructor(page: Page) {
    this.page = page;
    this.name = page.getByRole('textbox', { name: 'Name' });
    this.email = page.getByRole('textbox', { name: 'Email' });
    this.save = page.getByRole('button', { name: 'Save' });
  }

  async openNew() {
    await this.page.goto('/customers/new');
  }

  async openEdit(customerId: string) {
    await this.page.goto(`/customers/${customerId}/edit`);
  }

  async submit(fields: { name?: string; email?: string }) {
    if (fields.name !== undefined) {
      await this.name.fill(fields.name);
    }
    if (fields.email !== undefined) {
      await this.email.fill(fields.email);
    }
    await this.save.click();
  }
}
