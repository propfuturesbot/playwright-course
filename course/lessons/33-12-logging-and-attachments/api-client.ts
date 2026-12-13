import { test } from '@playwright/test';
import type { APIRequestContext } from '@playwright/test';

export type ApiCall = {
  method: string;
  path: string;
  status: number;
};

// Keeps a log of its calls, and attaches every refused
// response body to the test that made the call.
export class ApiClient {
  readonly calls: ApiCall[] = [];
  private readonly request: APIRequestContext;
  private readonly token: string;

  constructor(request: APIRequestContext, token: string) {
    this.request = request;
    this.token = token;
  }

  async post(path: string, data: object) {
    const response = await this.request.post(path, {
      headers: { Authorization: `Bearer ${this.token}` },
      data,
    });
    const status = response.status();
    const body = await response.json();
    this.calls.push({ method: 'POST', path, status });

    if (!response.ok()) {
      await test.info().attach(`POST ${path} ${status}`, {
        body: JSON.stringify({ request: data, body }, null, 2),
        contentType: 'application/json',
      });
    }
    return { status, body };
  }
}
