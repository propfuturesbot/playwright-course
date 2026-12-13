import { randomUUID } from 'node:crypto';
import type { APIRequestContext } from '@playwright/test';

export type Customer = { id: string; name: string; email: string };

// Builds a customer with sensible defaults and saves it through
// the API. Tests change only the fields they care about.
export class CustomerBuilder {
  private name = 'Mara Quill';
  private email = `mara.${randomUUID().slice(0, 8)}@example.test`;
  private company = 'Quill Stationers';

  named(name: string): this {
    this.name = name;
    return this;
  }

  async create(request: APIRequestContext): Promise<Customer> {
    const response = await request.post('/api/customers', {
      data: {
        name: this.name,
        email: this.email,
        company: this.company,
      },
    });
    if (response.status() !== 201) {
      throw new Error(`Customer not created: ${response.status()}`);
    }
    return (await response.json()) as Customer;
  }
}
