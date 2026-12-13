import {
  test,
  expect,
} from '../49-02-the-seed-test-using-our-fixtures/fixtures';

// Before any code is generated: is every expected result in
// specs/customers.md true on Orderly today? One row per
// "Creating customers" scenario that was kept.
const creating = [
  {
    scenario: '1.2 required fields empty',
    name: '',
    email: '',
    shows: ['Name is required.', 'Email is required.'],
  },
  {
    scenario: '1.3 invalid email',
    name: 'Noor Haddad',
    email: 'noor.haddad',
    shows: ['Enter a valid email address.'],
  },
  {
    scenario: '1.4 duplicate email',
    name: 'Avery Again',
    email: 'avery.abbot@example.test',
    shows: ['A customer with this email already exists.'],
  },
];

for (const row of creating) {
  test(`plan ${row.scenario}`, async ({ page }) => {
    await page.goto('/customers/new');
    await page.getByLabel('Name').fill(row.name);
    await page.getByLabel('Email').fill(row.email);
    await page.getByRole('button', { name: 'Save' }).click();

    for (const message of row.shows) {
      await expect(page.getByText(message)).toBeVisible();
    }
    await expect(
      page.getByRole('heading', { name: 'New customer' }),
    ).toBeVisible();
  });
}

test('plan 1.1 and 2.1: create, then rename', async ({ page }) => {
  await page.goto('/customers/new');
  await page.getByLabel('Name').fill('Noor Haddad');
  await page.getByLabel('Email').fill('noor.haddad@example.test');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(
    page.getByRole('heading', { name: 'Noor Haddad' }),
  ).toBeVisible();

  await page.getByRole('link', { name: 'Edit' }).click();
  await page.getByLabel('Name').fill('Noor Haddad-Lane');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(
    page.getByRole('heading', { name: 'Noor Haddad-Lane' }),
  ).toBeVisible();
});

test('plan 2.2: quick edit an email', async ({ page }) => {
  await page.goto('/customers/cus_001');
  await page.getByRole('button', { name: 'Quick edit' }).click();
  const dialog = page.getByRole('dialog', {
    name: 'Edit customer',
  });
  await dialog
    .getByLabel('Email')
    .fill('avery.lane@example.test');
  await dialog.getByRole('button', { name: 'Save' }).click();

  await expect(
    page.getByRole('status', { name: 'Notifications' }),
  ).toContainText('Customer saved');
  await expect(
    page.getByText('avery.lane@example.test'),
  ).toBeVisible();
});
