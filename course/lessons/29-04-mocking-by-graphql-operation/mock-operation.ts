import type { Page } from '@playwright/test';

// Answers one GraphQL operation with `json`; every other
// operation on the same address goes on to the server.
export async function mockOperation(
  page: Page,
  operationName: string,
  json: unknown,
) {
  await page.route('**/api/graphql', async (route) => {
    const body = route.request().postDataJSON();
    if (body?.operationName === operationName) {
      return route.fulfill({ json });
    }
    return route.fallback();
  });
}
