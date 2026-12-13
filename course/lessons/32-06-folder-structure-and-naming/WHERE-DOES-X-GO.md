# Where does X go?

| You need to add | It goes in | Named |
| --- | --- | --- |
| A new environment variable | `src/config/env.ts` | `env.baseUrl` |
| A call to a new API endpoint | A method on its client in `src/api` | `customers.client.ts`, `CustomersClient` |
| A table, form, modal or toast used on many pages | `src/components` | `table.component.ts`, `TableComponent` |
| A new locator on one page | The page object in `src/pages`, set in the constructor | `customers.page.ts`, `CustomersPage` |
| A task that crosses pages | A flow in `src/flows`, wrapped in `test.step` | `place-order.flow.ts`, `PlaceOrderFlow` |
| A way for tests to get a page, flow or client | A fixture in `src/fixtures` | fixture `customersPage` |
| A valid customer or order with unique values | A builder in `src/data` | `customer.builder.ts`, `buildCustomer()` |
| A domain check used in many tests | A matcher in `src/matchers` | `orders.matchers.ts`, `toHaveOrderStatus` |
| A small pure helper (dates, money) | `src/utils` | `dates.ts` |
| A new scenario | A spec in `tests/<feature>/` | `tests/customers/customers-list.spec.ts` |

Names: files in kebab-case with the layer as a suffix (`.page.ts`, `.component.ts`, `.flow.ts`, `.client.ts`,
`.builder.ts`, `.matchers.ts`); classes in PascalCase ending in the layer (`CustomersPage`); fixtures in camelCase
(`customersPage`); test titles say what the user does ("the customers list opens").
