import { request } from '@playwright/test';
import type {
  APIRequestContext,
  APIResponse,
} from '@playwright/test';

// Every call answers in the same shape. The status is kept,
// so a test can still check a 422 on purpose.
export type ApiResult<T = unknown> = {
  status: number;
  body: T;
};

// One thin wrapper: base URL and auth are set once, here.
export class ApiClient {
  private readonly context: APIRequestContext;

  constructor(context: APIRequestContext) {
    this.context = context;
  }

  static async create(
    baseURL: string,
    token: string,
  ): Promise<ApiClient> {
    const context = await request.newContext({
      baseURL,
      extraHTTPHeaders: { Authorization: `Bearer ${token}` },
    });
    return new ApiClient(context);
  }

  async get<T>(path: string): Promise<ApiResult<T>> {
    return this.read<T>(await this.context.get(path));
  }

  async post<T>(path: string, data: unknown) {
    return this.read<T>(await this.context.post(path, { data }));
  }

  async put<T>(path: string, data: unknown) {
    return this.read<T>(await this.context.put(path, { data }));
  }

  async delete<T>(path: string): Promise<ApiResult<T>> {
    return this.read<T>(await this.context.delete(path));
  }

  async dispose(): Promise<void> {
    await this.context.dispose();
  }

  private async read<T>(
    response: APIResponse,
  ): Promise<ApiResult<T>> {
    const text = await response.text();
    const body = (text ? JSON.parse(text) : null) as T;
    return { status: response.status(), body };
  }
}
