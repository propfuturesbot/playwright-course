import type { Page } from '@playwright/test';
import type { OrderlyApi } from '../api/orderly-api';
import { aNewCustomer } from '../data/customer-builder';
import { NewOrderPage } from '../pages/new-order-page';

// Flow. Rule: get the app into a state, check nothing.
export async function orderForNewCustomer(
  page: Page,
  api: OrderlyApi,
  product: string,
) {
  const customer = await api.createCustomer(aNewCustomer());
  const orders = new NewOrderPage(page);
  await orders.goto();
  await orders.chooseCustomer(customer.name);
  await orders.chooseProduct(product);
  await orders.place();
  await page.waitForURL(/\/orders\/ord_\d+$/);
  return customer;
}
