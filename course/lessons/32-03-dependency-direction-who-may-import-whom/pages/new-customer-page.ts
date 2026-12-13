import type { Page } from '@playwright/test';
import type { NewCustomer } from '../data/customer-builder';

// Middle layer: knows the page, imports only data types.
export class NewCustomerPage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.goto('/customers/new');
  }

  async save(customer: NewCustomer): Promise<void> {
    await this.page.getByLabel('Name').fill(customer.name);
    await this.page.getByLabel('Email').fill(customer.email);
    await this.page.getByRole('button', { name: 'Save' }).click();
  }
}
