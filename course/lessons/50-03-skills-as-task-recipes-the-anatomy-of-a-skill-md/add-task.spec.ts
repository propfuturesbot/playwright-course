import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

// What the write-test skill produces for the scenario
// "A manager adds a task to To do on the tasks board".
test('a manager adds a task to To do', async ({
  page,
  request,
}) => {
  const users = await createWorkspace(request);
  await signIn(page, users.manager);
  await page.goto('/tasks');

  const todo = page.getByRole('region', { name: 'To do' });
  await todo.getByRole('button', { name: 'Add task' }).click();
  await todo.getByLabel('Task title').fill('Order new toner');
  await todo.getByRole('button', { name: 'Add', exact: true })
    .click();

  const card = todo
    .getByRole('listitem')
    .filter({ hasText: 'Order new toner' });
  await expect(card).toBeVisible();
  await expect(page.getByTestId('column-count-todo'))
    .toHaveText('4 tasks');
});
