import { test as base, expect } from '@playwright/test';
import type { APIRequestContext } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';
import { OrderFormPage } from './pages/order-form.page';

type Fixtures = {
  api: APIRequestContext;
  orderForm: OrderFormPage;
};

// A fresh workspace per test. `page` is signed in as admin,
// `api` sends the same admin's bearer token.
export const test = base.extend<Fixtures>({
  api: async (
    { playwright, request, page, baseURL },
    use,
  ) => {
    const users = await createWorkspace(request);
    await signIn(page, users.admin);
    const api = await playwright.request.newContext({
      baseURL,
      extraHTTPHeaders: {
        Authorization: `Bearer ${users.admin.token}`,
      },
    });
    await use(api);
    await api.dispose();
  },
  orderForm: async ({ page, api }, use) => {
    void api; // signs the page in first
    await use(new OrderFormPage(page));
  },
});

export { expect };
