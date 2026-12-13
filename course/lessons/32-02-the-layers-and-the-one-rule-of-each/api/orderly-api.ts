import type { APIRequestContext } from '@playwright/test';
import type { NewCustomer } from '../data/customer-builder';

// API client. Rule: talk to the server, return data.
// No assertions here.
export class OrderlyApi {
  constructor(
    private readonly request: APIRequestContext,
    private readonly token: string,
  ) {}

  async createCustomer(customer: NewCustomer) {
    const response = await this.request.post('/api/customers', {
      headers: { Authorization: `Bearer ${this.token}` },
      data: customer,
    });
    return (await response.json()) as { id: string; name: string };
  }
}
