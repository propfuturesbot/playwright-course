import { test, expect } from '@playwright/test';
import { createWorkspace } from '../_shared/workspace';

type Customer = { id: string; company: string; status: string };
type Page = {
  items: Customer[];
  page: number;
  pageSize: number;
  total: number;
};

test('the customers list, edge by edge', async ({ request }) => {
  const users = await createWorkspace(request);
  const headers = {
    Authorization: `Bearer ${users.viewer.token}`,
  };
  const list = async (params: Record<string, string | number>) => {
    const response = await request.get<Page>('/api/customers', {
      headers,
      params,
    });
    await expect(response).toBeOK();
    return response.json();
  };

  await test.step('every page, no duplicates', async () => {
    const seen: string[] = [];
    for (let page = 1; page <= 3; page++) {
      const body = await list({ page, pageSize: 25 });
      expect(body.total).toBe(60);
      seen.push(...body.items.map((c) => c.id));
    }
    expect(seen).toHaveLength(60);
    expect(new Set(seen).size).toBe(60);
  });

  await test.step('the last page is half full', async () => {
    const body = await list({ page: 3, pageSize: 25 });
    expect(body.items).toHaveLength(10);
  });

  await test.step('sorted by company, ties by id', async () => {
    const body = await list({ sort: 'company', pageSize: 50 });
    const keys = body.items.map((c) => [
      c.company.toLowerCase(),
      c.id,
    ]);
    const sorted = [...keys].sort((a, b) =>
      a[0] === b[0]
        ? a[1].localeCompare(b[1])
        : a[0].localeCompare(b[0]),
    );
    expect(keys).toEqual(sorted);
  });

  await test.step('a filter keeps only its rows', async () => {
    const body = await list({ status: 'lead', pageSize: 50 });
    expect(body.total).toBe(12);
    expect(body.items.every((c) => c.status === 'lead')).toBe(true);
  });

  await test.step('a filter that matches nothing', async () => {
    const body = await list({ q: 'no such customer' });
    expect(body).toMatchObject({ items: [], total: 0 });
  });

  await test.step('a page past the end', async () => {
    const body = await list({ page: 7, pageSize: 10 });
    expect(body).toMatchObject({ items: [], page: 7, total: 60 });
  });
});
