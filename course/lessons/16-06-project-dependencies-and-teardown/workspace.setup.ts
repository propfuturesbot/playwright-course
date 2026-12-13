import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { test as setup, expect } from '@playwright/test';
import { seedFile } from './seed-file';

setup('seed a workspace', async ({ request }) => {
  // No leftovers from an earlier run.
  rmSync(seedFile, { force: true });

  const created = await request.post('/api/test/workspaces', {
    data: { name: 'Seeded by setup' },
  });
  expect(created.status()).toBe(201);
  const { users } = await created.json();

  // The scenario: one extra customer the tests rely on.
  const customer = await request.post('/api/customers', {
    headers: { Authorization: `Bearer ${users.admin.token}` },
    data: {
      name: 'Mira Okafor',
      email: 'mira.okafor@example.test',
      country: 'NG',
    },
  });
  expect(customer.status()).toBe(201);

  mkdirSync(path.dirname(seedFile), { recursive: true });
  writeFileSync(seedFile, JSON.stringify(users));
});
