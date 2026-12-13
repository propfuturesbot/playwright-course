import { test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { NewCustomerPage } from '../pages/new-customer-page';
import type { NewCustomer } from '../pages/new-customer-page';
import { NewOrderPage } from '../pages/new-order-page';
import type { ApiClient } from '../api/api-client';

// Gets the app into a state: an order placed for a brand-new
// customer. It waits for each page, but asserts nothing: the
// checks belong to the test that uses it.
export class PlaceOrderFlow {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // Through the UI. Returns the new order's id.
  async forNewCustomer(
    customer: NewCustomer,
    productId: string,
  ): Promise<string> {
    const title = 'Place an order for a new customer';
    return test.step(title, async () => {
      const customers = new NewCustomerPage(this.page);
      await customers.goto();
      await customers.create(customer);
      await this.page.waitForURL(/\/customers\/cus_\d+$/);

      const orders = new NewOrderPage(this.page);
      await orders.goto();
      await orders.place(customer.name, productId);
      await this.page.waitForURL(/\/orders\/ord_\d+$/);
      return this.page.url().split('/').pop()!;
    });
  }
}

type Created = { id: string };

// The same state, reached through the API: no pages at all.
export async function placeOrderByApi(
  api: ApiClient,
  customer: NewCustomer,
  productId: string,
): Promise<string> {
  return test.step('Place an order by API', async () => {
    const made = await api.post<Created>(
      '/api/customers',
      customer,
    );
    const order = await api.post<Created>('/api/orders', {
      customerId: made.body.id,
      lines: [{ productId, quantity: 1 }],
      status: 'placed',
    });
    // Not a check of the feature: a setup that failed stops here.
    if (order.status !== 201) {
      throw new Error(`Order not created: HTTP ${order.status}`);
    }
    return order.body.id;
  });
}
