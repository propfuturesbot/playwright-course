import type { CustomersPage } from '../pages/customers-page';

// Flows talk to page objects, never to the bare page.
export async function findCustomers(
  customers: CustomersPage,
  text: string,
): Promise<void> {
  await customers.open();
  await customers.searchFor(text);
}
