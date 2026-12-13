import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// One customer as an object, three as an array of objects.
const avery = {
  name: 'Avery Abbot',
  company: 'Bluefern Supply',
};
const firstThree = [
  avery,
  { name: 'Avery Calloway', company: 'Granite Peak Tools' },
  { name: 'Avery Ellery', company: 'Lanternworks' },
];

// Destructuring: take the pieces out by name or by position.
const { name, company } = avery;
const [first, second] = firstThree;

// `{ page, request }` destructures the fixtures object too.
test('the table and the API agree', async ({ page, request }) => {
  expect(first.name).toBe(name);
  expect(second.company).toBe('Granite Peak Tools');

  // A fresh workspace: we only need its admin user.
  const { admin } = await createWorkspace(request);
  const response = await request.get('/api/customers', {
    headers: { Authorization: `Bearer ${admin.token}` },
  });
  const { items, total } = await response.json();
  expect(total).toBe(60);
  expect(items.slice(0, 3)).toMatchObject(firstThree);

  await signIn(page, admin);
  await page.goto('/customers');
  const row = page.getByRole('row', { name });
  await expect(row).toContainText(company);
});
