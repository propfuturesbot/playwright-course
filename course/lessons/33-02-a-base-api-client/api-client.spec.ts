import { test, expect } from '@playwright/test';
import { ApiClient } from './api/api-client';
import { createWorkspace } from '../_shared/workspace';

type Health = { status: string; version: string };
type ApiError = {
  error: {
    code: string;
    message: string;
    fields?: Record<string, string>;
  };
};

let api: ApiClient;

test.beforeEach(async ({ request, baseURL }) => {
  const users = await createWorkspace(request);
  api = await ApiClient.create(baseURL!, users.admin.token);
});

test.afterEach(async () => {
  await api.dispose();
});

test('the health endpoint answers ok', async () => {
  const health = await api.get<Health>('/api/health');

  expect(health.status).toBe(200);
  expect(health.body.status).toBe('ok');
});

test('a customer without an email is a 422', async () => {
  const result = await api.post<ApiError>('/api/customers', {
    name: 'Noor Haddad',
  });

  expect(result.status).toBe(422);
  expect(result.body.error.code).toBe('validation_error');
  expect(result.body.error.fields).toHaveProperty('email');
});

test('the token is sent on every call', async () => {
  const me = await api.get<{ user: { role: string } }>('/api/me');

  expect(me.status).toBe(200);
  expect(me.body.user.role).toBe('admin');
});
