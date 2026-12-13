import { test as base } from '@playwright/test';
import { CustomersPage } from './customers-page';
import { OrdersPage } from './orders-page';

// Page objects, built once per test, only when asked for.
export const test = base.extend<{
  customersPage: CustomersPage;
  ordersPage: OrdersPage;
}>({
  customersPage: async ({ page }, use) => {
    await use(new CustomersPage(page));
  },
  ordersPage: async ({ page }, use) => {
    await use(new OrdersPage(page));
  },
});
