import type { Locator, Page } from '@playwright/test';

export type CustomerFields = {
  name?: string;
  email?: string;
  company?: string;
};

// The new and edit customer form.
export class CustomerForm {
  readonly name: Locator;
  readonly email: Locator;
  readonly company: Locator;
  readonly save: Locator;

  constructor(page: Page) {
    this.name = page.getByRole('textbox', { name: 'Name' });
    this.email = page.getByRole('textbox', { name: 'Email' });
    this.company = page.getByRole('textbox', { name: 'Company' });
    this.save = page.getByRole('button', { name: 'Save' });
  }

  async fill(fields: CustomerFields): Promise<void> {
    if (fields.name !== undefined) {
      await this.name.fill(fields.name);
    }
    if (fields.email !== undefined) {
      await this.email.fill(fields.email);
    }
    if (fields.company !== undefined) {
      await this.company.fill(fields.company);
    }
  }
}
