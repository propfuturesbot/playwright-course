import {
  test as base,
  expect,
} from '../../49-02-the-seed-test-using-our-fixtures/fixtures';
import { CustomerFormPage } from './customer-form-page';

// The page object becomes a fixture, on top of the seed's
// fixtures (fresh workspace, signed in as manager).
type Pages = { customerForm: CustomerFormPage };

export const test = base.extend<Pages>({
  customerForm: async ({ page }, use) => {
    await use(new CustomerFormPage(page));
  },
});

export { expect };
