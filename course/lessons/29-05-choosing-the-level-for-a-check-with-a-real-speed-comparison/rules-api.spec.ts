import { test, expect } from '@playwright/test';
import { rules } from './rules';

for (const { rule, fields, field, message } of rules) {
  test(`API: ${rule}`, async ({ request }) => {
    const login = await request.post('/api/auth/login', {
      data: { email: 'admin@orderly.test', password: 'orderly123' },
    });
    await expect(login).toBeOK();

    const response = await request.post('/api/customers', {
      data: fields,
    });

    expect([409, 422]).toContain(response.status());
    const { error } = await response.json();
    expect(error.fields[field]).toBe(message);
  });
}
