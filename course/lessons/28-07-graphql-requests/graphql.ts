import type { APIRequestContext } from '@playwright/test';

// One address for every operation: the query and its variables
// travel in the JSON body.
export async function gql(
  request: APIRequestContext,
  token: string,
  query: string,
  variables: Record<string, unknown> = {},
) {
  const response = await request.post('/api/graphql', {
    headers: { Authorization: `Bearer ${token}` },
    data: { query, variables },
  });
  return { status: response.status(), body: await response.json() };
}
