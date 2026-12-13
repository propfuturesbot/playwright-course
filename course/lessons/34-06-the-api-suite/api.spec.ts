import { randomUUID } from 'node:crypto';
import { test } from '@playwright/test';
import { createWorkspace } from '../_shared/workspace';
import { expect } from './api-expect';
import { CustomersClient, OrdersClient } from './clients';
import { customerShape, pageShape } from './shapes';

const email = () => `api.${randomUUID().slice(0, 8)}@example.test`;

test.describe('customers API', () => {
  let customers: CustomersClient;

  test.beforeEach(async ({ request }) => {
    const users = await createWorkspace(request);
    customers = new CustomersClient(request, users.admin.token);
  });

  test('create returns the customer and its address', {
    tag: '@smoke',
  }, async () => {
    const response = await customers.create({
      name: 'Ines Varga',
      email: email(),
    });

    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body).toEqual(customerShape);
    expect(body).toMatchObject({ name: 'Ines Varga', version: 1 });
    expect(response.headers()['location']).toBe(
      `/api/customers/${body.id}`,
    );
  });

  test('a bad email is a 422 that names the field', async () => {
    const response = await customers.create({
      name: 'Ines Varga',
      email: 'not-an-email',
    });

    await expect(response).toHaveErrorCode(422, 'validation_error');
    expect((await response.json()).error.fields).toHaveProperty(
      'email',
    );
  });

  test('a duplicate email is a 409', async () => {
    const response = await customers.create({
      name: 'Avery Again',
      email: 'avery.abbot@example.test',
    });
    await expect(response).toHaveErrorCode(409, 'duplicate_email');
  });

  test('a stale update is refused with 412', async () => {
    const first = await customers.get('cus_001');
    const etag = first.headers()['etag'];
    await customers.update('cus_001', { tier: 'gold' }, etag);

    const stale = await customers.update(
      'cus_001',
      { tier: 'platinum' },
      etag,
    );
    await expect(stale).toHaveErrorCode(412, 'precondition_failed');
  });

  test('the list is paged', { tag: '@smoke' }, async () => {
    const response = await customers.list({
      page: 3,
      pageSize: 25,
    });

    await expect(response).toBeOK();
    const body = await response.json();
    expect(body).toEqual(pageShape);
    expect(body).toMatchObject({
      page: 3,
      pageSize: 25,
      total: 60,
    });
    expect(body.items).toHaveLength(10);
    for (const item of body.items) {
      expect(item).toEqual(customerShape);
    }
  });
});

test.describe('orders API', () => {
  let orders: OrdersClient;

  test.beforeEach(async ({ request }) => {
    const users = await createWorkspace(request);
    orders = new OrdersClient(request, users.admin.token);
  });

  test('the server computes the total', async () => {
    const response = await orders.create({
      customerId: 'cus_021',
      lines: [{ productId: 'prd_008', quantity: 2 }],
      discountPercent: 10,
    });

    expect(response.status()).toBe(201);
    expect(await response.json()).toMatchObject({
      number: expect.stringMatching(/^ORD-\d+$/),
      status: 'draft',
      subtotal: 37800,
      total: 34020,
    });
  });

  test('an illegal status move is a 409', async () => {
    // ord_001 is a draft; a draft cannot jump to shipped.
    const response = await orders.move('ord_001', 'shipped');
    await expect(response).toHaveErrorCode(
      409,
      'illegal_status_transition',
    );
  });
});
