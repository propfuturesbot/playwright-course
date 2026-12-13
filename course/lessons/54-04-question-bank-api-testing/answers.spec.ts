import { test, expect } from '@playwright/test';
import { createWorkspace } from '../_shared/workspace';
import type { WorkspaceUsers } from '../_shared/workspace';

type Customer = { id: string; tier: string; status: string };
type CustomerList = { items: Customer[]; total: number };

let users: WorkspaceUsers;
const as = (role: keyof WorkspaceUsers) => ({
  Authorization: `Bearer ${users[role].token}`,
});

// Only the request fixture: no browser is launched.
test.beforeEach(async ({ request }) => {
  users = await createWorkspace(request);
});

test('negative cases for create', async ({ request }) => {
  const valid = { name: 'Robin Vale', email: 'robin@example.test' };
  type Headers = Record<string, string>;
  const post = (headers: Headers, data: object) =>
    request.post('/api/customers', { headers, data });

  const codes = [
    (await post(as('admin'), { email: valid.email })).status(),
    (await post(as('admin'), valid)).status(),
    (await post(as('admin'), valid)).status(),
    (await post({}, valid)).status(),
    (await post(as('viewer'), valid)).status(),
  ];
  console.log(`no name, ok, again, no token, viewer: ${codes}`);
  expect(codes).toEqual([422, 201, 409, 401, 403]);
});

test('If-Match: a stale save is refused', async ({ request }) => {
  const url = '/api/customers/cus_002';
  const read = await request.get(url, { headers: as('admin') });
  const etag = read.headers()['etag'];
  const save = (tier: string) =>
    request.put(url, {
      headers: { ...as('admin'), 'If-Match': etag },
      data: { tier },
    });

  expect((await save('gold')).status()).toBe(200);
  expect((await save('platinum')).status()).toBe(412);
  const after = await request.get(url, { headers: as('admin') });
  expect((await after.json()).tier).toBe('gold');
});

test('params are added to the query', async ({ request }) => {
  const response = await request.get('/api/customers?tier=gold', {
    headers: as('admin'),
    params: { status: 'active' },
  });
  console.log(response.url());
  // A type is not proof: still assert the values.
  const body: CustomerList = await response.json();
  expect(body.items.length).toBeGreaterThan(0);
  for (const customer of body.items) {
    expect(customer).toMatchObject({
      tier: 'gold',
      status: 'active',
    });
  }
});

test('hybrid: log in by API, check the UI', async ({ page }) => {
  const { email, password } = users.admin;
  const login = await page.request.post('/api/auth/login', {
    data: { email, password },
  });
  await expect(login).toBeOK();

  // The page shares the cookie the API call received.
  await page.goto('/customers');
  await expect(
    page.getByRole('table', { name: 'Customers' }),
  ).toBeVisible();
});
