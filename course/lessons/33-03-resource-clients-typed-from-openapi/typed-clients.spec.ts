import { test, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createWorkspace } from '../_shared/workspace';
import { CustomersClient } from './customers-client';
import { generateTypes } from './generate-types';
import type { OpenApiDoc } from './generate-types';

const names = ['Customer', 'CustomerList', 'CustomerCreate'];
const typesFile = path.join(__dirname, 'api-types.ts');

test('the types match the live document', async ({ request }) => {
  const doc: OpenApiDoc = await (
    await request.get('/api/openapi.json')
  ).json();
  const fresh = generateTypes(doc, names);

  expect(fresh).toBe(fs.readFileSync(typesFile, 'utf8'));
  console.log('api-types.ts is in sync with /api/openapi.json');
});

test('the customers client, typed end to end', async ({
  request,
  playwright,
  baseURL,
}) => {
  const users = await createWorkspace(request);
  const api = await playwright.request.newContext({
    baseURL,
    extraHTTPHeaders: {
      Authorization: `Bearer ${users.admin.token}`,
    },
  });
  const customers = new CustomersClient(api);

  const created = await customers.create({
    name: 'Ines Moreau',
    email: 'ines.moreau@example.test',
  });
  const found = await customers.findByName('Ines Moreau');

  expect(found?.id).toBe(created.id);
  console.log(`created ${created.id}, status ${created.status}`);
  await api.dispose();
});

test('a renamed field fails the type check', async ({
  request,
}) => {
  const doc: OpenApiDoc = await (
    await request.get('/api/openapi.json')
  ).json();
  // The backend renames name to fullName.
  const customer = doc.components.schemas.Customer;
  const props = customer.properties ?? {};
  props.fullName = props.name;
  delete props.name;
  customer.required = customer.required?.map((key) =>
    key === 'name' ? 'fullName' : key,
  );

  const dir = path.join(__dirname, '.drift');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    path.join(dir, 'api-types.ts'),
    generateTypes(doc, names),
  );
  fs.copyFileSync(
    path.join(__dirname, 'customers-client.ts'),
    path.join(dir, 'customers-client.ts'),
  );

  let errors = '';
  try {
    execFileSync('npx', [
      'tsc', '--ignoreConfig', '--noEmit', '--strict',
      '--skipLibCheck', '--target', 'ES2022',
      '--module', 'preserve', '--moduleResolution', 'bundler',
      '--types', 'node',
      path.join(dir, 'customers-client.ts'),
    ], { encoding: 'utf8' });
  } catch (error) {
    errors = (error as { stdout: string }).stdout;
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }

  const first = errors.split('\n')[0];
  console.log(first.slice(first.indexOf('error')));
  expect(errors).toContain(
    "Property 'name' does not exist on type 'Customer'",
  );
});
