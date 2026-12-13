import type { Page } from '@playwright/test';
import { FormComponent } from '../components/form';

export type NewCustomer = { name: string; email: string };

export class NewCustomerPage {
  readonly page: Page;
  readonly form: FormComponent;

  constructor(page: Page) {
    this.page = page;
    this.form = new FormComponent(
      page.getByRole('form', { name: 'Customer' }),
    );
  }

  async goto(): Promise<void> {
    await this.page.goto('/customers/new');
  }

  async create(customer: NewCustomer): Promise<void> {
    await this.form.fill({
      Name: customer.name,
      Email: customer.email,
    });
    await this.form.submit('Save');
  }
}
