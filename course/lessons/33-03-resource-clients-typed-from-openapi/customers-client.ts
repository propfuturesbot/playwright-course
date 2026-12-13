import type { APIRequestContext } from '@playwright/test';
import type {
  Customer,
  CustomerCreate,
  CustomerList,
} from './api-types';

// One client per resource. It sends and returns; tests assert.
export class CustomersClient {
  constructor(private readonly api: APIRequestContext) {}

  async list(search: string): Promise<CustomerList> {
    const res = await this.api.get('/api/customers', {
      params: { q: search },
    });
    return (await res.json()) as CustomerList;
  }

  async create(data: CustomerCreate): Promise<Customer> {
    const res = await this.api.post('/api/customers', { data });
    return (await res.json()) as Customer;
  }

  async findByName(name: string): Promise<Customer | undefined> {
    const { items } = await this.list(name);
    return items.find((c) => c.name === name);
  }
}
