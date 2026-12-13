import { test, expect } from '@playwright/test';

// GitHub's public REST API: read-only, no token, no account.
test.use({
  baseURL: 'https://api.github.com',
  extraHTTPHeaders: {
    Accept: 'application/vnd.github+json',
  },
});

test('a public repository', { tag: '@external' }, async ({
  request,
}) => {
  const response = await request.get('/repos/microsoft/playwright');

  await expect(response).toBeOK();
  // Without a token, GitHub allows 60 requests an hour.
  expect(response.headers()['x-ratelimit-limit']).toBe('60');
  expect(await response.json()).toEqual(
    expect.objectContaining({
      full_name: 'microsoft/playwright',
      private: false,
      owner: expect.objectContaining({ login: 'microsoft' }),
    }),
  );
});

test('its releases include 1.66.0', { tag: '@external' }, async ({
  request,
}) => {
  const response = await request.get(
    '/repos/microsoft/playwright/releases',
    { params: { per_page: 10 } },
  );

  await expect(response).toBeOK();
  expect(await response.json()).toContainEqual(
    expect.objectContaining({
      tag_name: 'v1.66.0',
      draft: false,
    }),
  );
});
