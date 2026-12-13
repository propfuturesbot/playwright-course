import { test, expect } from './fixtures';
import type { Customer } from './customer';
import { signIn } from '../_shared/sign-in';

const expected: Customer = {
  id: 'cus_001',
  name: 'Avery Abbot',
  email: 'avery.abbot@example.test',
  company: 'Bluefern Supply',
  status: 'active',
  tier: 'standard',
};

test('the API customer fits the shape and the page', async ({
  page,
  firstCustomer,
}) => {
  // An interface has no index signature, so spread it into a
  // plain object for toMatchObject().
  expect(firstCustomer).toMatchObject({ ...expected });

  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto(`/customers/${firstCustomer.id}`);
  await expect(
    page.getByRole('heading', { name: firstCustomer.name }),
  ).toBeVisible();
  await expect(page.getByRole('main')).toContainText(
    firstCustomer.email,
  );
});
