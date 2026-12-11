import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

test('dragTo moves a card to another column', async ({
  page,
  request,
}) => {
  // The move is saved, so this test gets its own workspace.
  const users = await createWorkspace(request);
  await signIn(page, users.admin);
  await page.goto('http://localhost:4100/tasks');

  const todo = page.getByRole('list', { name: 'To do' });
  const done = page.getByRole('list', { name: 'Done' });
  const card = todo
    .getByRole('listitem')
    .filter({ hasText: 'Call new leads' });

  await card.dragTo(done);

  await expect(done).toContainText('Call new leads');
  await expect(page.getByTestId('column-count-done')).toHaveText(
    '4 tasks',
  );
});

test('a pointer-events list: the manual steps', async ({
  page,
}) => {
  // This list is not saved, so the demo account is fine.
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('http://localhost:4100/tasks');
  const list = page.getByRole('list', { name: 'Priorities' });
  const target = list.getByText('Reply to supplier quotes');

  await list.getByText('Archive closed orders').hover();
  await page.mouse.down();
  // Two moves over the target, as the docs advise.
  await target.hover();
  await target.hover();
  await page.mouse.up();

  await expect(list.getByRole('listitem')).toHaveText([
    'Archive closed orders',
    'Reply to supplier quotes',
    'Review overdue invoices',
    'Plan the spring catalog',
    'Update shipping rates',
  ]);
});

test('drop a file from outside the page', async ({ page }) => {
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('http://localhost:4100/playground/mouse');

  await page.getByTestId('external-drop-zone').drop({
    files: {
      name: 'notes.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('Hello'),
    },
  });

  await expect(
    page.getByRole('list', { name: 'Dropped files' }),
  ).toContainText('notes.txt');
});
