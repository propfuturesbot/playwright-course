import type { Page } from '@playwright/test';
import { NewCustomerPage } from '../pages/new-customer-page';
import { aCustomer } from '../data/customer-builder';
import type { NewCustomer } from '../data/customer-builder';

// Top of the framework: a flow may import pages and data.
export async function addCustomer(
  page: Page,
): Promise<NewCustomer> {
  const customer = aCustomer();
  const form = new NewCustomerPage(page);
  await form.open();
  await form.save(customer);
  return customer;
}
