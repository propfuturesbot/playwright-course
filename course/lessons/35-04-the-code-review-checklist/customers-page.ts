import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';

export class CustomersPage {
  constructor(private readonly page: Page) {}

  async add(name: string, email: string): Promise<void> {
    await this.page.goto('/customers/new');
    await this.page.getByLabel('Name').fill(name);
    await this.page.getByLabel('Email').fill(email);
    await this.page.getByRole('button', { name: 'Save' }).click();
  }

  heading(name: string) {
    return this.page.getByRole('heading', { name });
  }

  // As submitted: an assertion hidden in the page object.
  async checkSaved(): Promise<void> {
    await expect(this.page.getByRole('heading')).toBeVisible();
  }
}
