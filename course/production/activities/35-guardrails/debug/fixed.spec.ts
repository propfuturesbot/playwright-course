import { test, expect } from '@playwright/test';
import type { APIRequestContext } from '@playwright/test';

async function createCustomer(api: APIRequestContext, name: string) {
  const email = `customer.${Date.now()}@example.test`;
  const response = await api.post('/api/customers', {
    data: { name, email },
  });
  return (await response.json()) as { id: string; name: string };
}

test('a customer made by API opens on its page', async ({ page }) => {
  const made = await page.request.post('/api/test/workspaces');
  const { users } = await made.json();
  await page.request.post('/api/auth/login', {
    data: { email: users.admin.email, password: users.admin.password },
  });

  const customer = await createCustomer(page.request, 'Robin Vale');
  await page.goto(`/customers/${customer.id}`);
  await expect(
    page.getByRole('heading', { name: 'Robin Vale' }),
  ).toBeVisible();
});
