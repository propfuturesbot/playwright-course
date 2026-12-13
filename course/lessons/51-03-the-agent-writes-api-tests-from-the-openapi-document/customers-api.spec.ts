import { test, expect } from './fixtures';

type Customer = { id: string; name: string; email: string };
type Page = {
  items: Customer[];
  page: number;
  pageSize: number;
  total: number;
};

test.describe('GET /api/customers: paging and sorting', () => {
  test('page 2 of 10, sorted by name descending', async ({
    customers,
  }) => {
    const response = await customers.list({
      page: 2,
      pageSize: 10,
      sort: 'name',
      order: 'desc',
    });
    expect(response.status()).toBe(200);
    const body = (await response.json()) as Page;
    expect(body).toMatchObject({
      page: 2,
      pageSize: 10,
      total: 60,
    });
    expect(body.items).toHaveLength(10);
    const names = body.items.map((c) => c.name.toLowerCase());
    for (let i = 1; i < names.length; i++) {
      expect(names[i - 1] >= names[i]).toBe(true);
    }
  });

  test('a page past the end is empty, total stays', async ({
    customers,
  }) => {
    const response = await customers.list({ page: 99 });
    expect(response.status()).toBe(200);
    const body = (await response.json()) as Page;
    expect(body.items).toEqual([]);
    expect(body.total).toBe(60);
  });

  test('a page size not in the contract is 422', async ({
    customers,
  }) => {
    const response = await customers.list({ pageSize: 7 });
    expect(response.status()).toBe(422);
    expect(await response.json()).toMatchObject({
      error: {
        code: 'validation_error',
        fields: { pageSize: 'Page size must be 10, 25 or 50.' },
      },
    });
  });
});

test.describe('POST /api/customers: what must be refused', () => {
  test('a duplicate email is 409', async ({ customers }) => {
    const existing = await customers.get('cus_001');
    const { email } = (await existing.json()) as Customer;

    const response = await customers.create({
      name: 'Copy Of Avery',
      email,
    });
    expect(response.status()).toBe(409);
    expect(await response.json()).toMatchObject({
      error: { code: 'duplicate_email' },
    });
  });

  test('a missing email is 422 with the field named', async ({
    customers,
  }) => {
    const response = await customers.create({ name: 'No Mail' });
    expect(response.status()).toBe(422);
    expect(await response.json()).toMatchObject({
      error: { fields: { email: 'Email is required.' } },
    });
  });
});

test('PUT with a stale If-Match is 412', async ({
  customers,
}) => {
  const first = await customers.get('cus_002');
  const etag = first.headers()['etag'];
  expect(etag).toBe('"1"');

  const update = await customers.update(
    'cus_002',
    { tier: 'gold' },
    etag,
  );
  expect(update.status()).toBe(200);
  expect(update.headers()['etag']).toBe('"2"');

  const stale = await customers.update(
    'cus_002',
    { tier: 'standard' },
    etag,
  );
  expect(stale.status()).toBe(412);
  expect(await stale.json()).toMatchObject({
    error: { code: 'precondition_failed' },
  });
});

// The error cases above are the ones the contract lists.
test('the contract lists 409, 412 and 422', async ({
  request,
}) => {
  const doc = await (await request.get('/api/openapi.json')).json();
  const customers = doc.paths['/api/customers'];
  const one = doc.paths['/api/customers/{id}'];
  expect(Object.keys(customers.get.responses)).toContain('422');
  expect(Object.keys(customers.post.responses)).toEqual(
    expect.arrayContaining(['409', '422']),
  );
  expect(Object.keys(one.put.responses)).toContain('412');
});
