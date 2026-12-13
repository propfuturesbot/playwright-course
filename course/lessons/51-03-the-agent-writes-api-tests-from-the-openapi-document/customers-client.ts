import type { APIRequestContext } from '@playwright/test';

export type ListQuery = {
  page?: number;
  pageSize?: number;
  sort?: 'name' | 'company' | 'createdAt' | 'status';
  order?: 'asc' | 'desc';
};

// The existing API client the agent is told to reuse.
export class CustomersClient {
  constructor(
    private readonly api: APIRequestContext,
  ) {}

  list(query: ListQuery = {}) {
    return this.api.get('/api/customers', { params: query });
  }

  get(id: string) {
    return this.api.get(`/api/customers/${id}`);
  }

  create(data: Record<string, unknown>) {
    return this.api.post('/api/customers', { data });
  }

  update(
    id: string,
    data: Record<string, unknown>,
    ifMatch?: string,
  ) {
    return this.api.put(`/api/customers/${id}`, {
      data,
      headers: ifMatch ? { 'If-Match': ifMatch } : {},
    });
  }
}
