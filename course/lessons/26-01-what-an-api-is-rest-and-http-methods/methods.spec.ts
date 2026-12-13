import { test, expect } from '@playwright/test';
import { createWorkspace } from '../_shared/workspace';

// One resource, /api/customers, and a method for each job.
test('the customers resource, method by method', async ({
  request,
}) => {
  const { admin } = await createWorkspace(request);
  const headers = { Authorization: `Bearer ${admin.token}` };

  // GET reads: one page of the list. Nothing changes.
  const list = await request.get('/api/customers', {
    headers,
    params: { page: 1, pageSize: 10, sort: 'name' },
  });
  expect(list.status()).toBe(200);
  const { total } = await list.json();
  console.log('GET list:', list.status(), 'total', total);

  // POST creates a new customer and answers 201 Created.
  const created = await request.post('/api/customers', {
    headers,
    data: { name: 'Noor Haddad', email: 'noor@example.test' },
  });
  expect(created.status()).toBe(201);
  const { id } = await created.json();
  console.log('POST:', created.status(), id);

  // PUT changes one customer. Orderly's PUT changes only the
  // fields you send, so the name stays. Twice: same result.
  const update = { email: 'noor.h@example.test' };
  for (const attempt of [1, 2]) {
    const put = await request.put(`/api/customers/${id}`, {
      headers,
      data: update,
    });
    const body = await put.json();
    console.log(
      `PUT #${attempt}:`,
      put.status(),
      body.name,
      body.email,
    );
    expect(body).toMatchObject({ name: 'Noor Haddad', ...update });
  }

  // No PATCH route in Orderly's contract.
  const patch = await request.patch(`/api/customers/${id}`, {
    headers,
    data: update,
  });
  console.log('PATCH:', patch.status());
  expect(patch.status()).toBe(404);

  // DELETE removes it. Reading it again finds nothing.
  const removed = await request.delete(`/api/customers/${id}`, {
    headers,
  });
  console.log('DELETE:', removed.status());
  await expect(removed).toBeOK();

  const gone = await request.get(`/api/customers/${id}`, {
    headers,
  });
  console.log('GET after DELETE:', gone.status());
  expect(gone.status()).toBe(404);
});
