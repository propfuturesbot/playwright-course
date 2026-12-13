import { test as workspace } from './workspace';
import { CustomersPage } from '../pages/customers-page';
import { NewCustomerPage } from '../pages/new-customer-page';
import { NewOrderPage } from '../pages/new-order-page';

type Pages = {
  customersPage: CustomersPage;
  newCustomerPage: NewCustomerPage;
  newOrderPage: NewOrderPage;
};

export const test = workspace.extend<Pages>({
  customersPage: async ({ page }, use) => {
    await use(new CustomersPage(page));
  },
  newCustomerPage: async ({ page }, use) => {
    await use(new NewCustomerPage(page));
  },
  newOrderPage: async ({ page }, use) => {
    await use(new NewOrderPage(page));
  },
});
