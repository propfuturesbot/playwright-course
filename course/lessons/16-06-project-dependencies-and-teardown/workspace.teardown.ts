import { existsSync, readFileSync, rmSync } from 'node:fs';
import { test as teardown, expect } from '@playwright/test';
import { seedFile } from './seed-file';

teardown('delete the workspace', async ({ request }) => {
  // Teardown runs even when setup failed: then there is
  // nothing to delete.
  teardown.skip(!existsSync(seedFile), 'Setup made no workspace');

  const users = JSON.parse(readFileSync(seedFile, 'utf8'));
  const response = await request.delete('/api/test/workspace', {
    headers: { Authorization: `Bearer ${users.admin.token}` },
  });
  expect(response.ok()).toBe(true);
  rmSync(seedFile);
});
