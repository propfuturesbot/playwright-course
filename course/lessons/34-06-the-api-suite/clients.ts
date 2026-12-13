import type { APIRequestContext } from '@playwright/test';

type Body = Record<string, unknown>;

// Thin clients: one method per endpoint, no assertions inside.
class Client {
  constructor(
    protected readonly request: APIRequestContext,
    private readonly token: string,
  ) {}

  protected headers(extra: Record<string, string> = {}) {
    return { Authorization: `Bearer ${this.token}`, ...extra };
  }
}

export class CustomersClient extends Client {
  list(params: Record<string, string | number> = {}) {
    return this.request.get('/api/customers', {
      headers: this.headers(),
      params,
    });
  }

  get(id: string) {
    return this.request.get(`/api/customers/${id}`, {
      headers: this.headers(),
    });
  }

  create(data: Body) {
    return this.request.post('/api/customers', {
      headers: this.headers(),
      data,
    });
  }

  update(id: string, data: Body, ifMatch?: string) {
    const extra: Record<string, string> = ifMatch
      ? { 'If-Match': ifMatch }
      : {};
    return this.request.put(`/api/customers/${id}`, {
      headers: this.headers(extra),
      data,
    });
  }
}

export class OrdersClient extends Client {
  create(data: Body) {
    return this.request.post('/api/orders', {
      headers: this.headers(),
      data,
    });
  }

  move(id: string, status: string) {
    return this.request.post(`/api/orders/${id}/status`, {
      headers: this.headers(),
      data: { status },
    });
  }
}
