import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';

test.describe('tasks board', () => {
  // Group form: one callback skips every test in this block.
  test.skip(
    ({ browserName }) => browserName === 'webkit',
    'Board drag and drop is not covered on WebKit yet',
  );

  test.beforeEach(async ({ page, request, isMobile }) => {
    // Before the hook body runs: no work on mobile at all.
    test.fixme(isMobile, 'The board has no mobile layout yet');
    const users = await createWorkspace(request);
    await signIn(page, users.admin);
    await page.goto('/tasks');
  });

  test('drag a card to Done', async ({ page, browserName }) => {
    test.skip(
      browserName === 'firefox',
      'Firefox runs the keyboard "Move to..." test instead',
    );
    const todo = page.getByRole('list', { name: 'To do' });
    const done = page.getByRole('list', { name: 'Done' });
    await todo
      .getByRole('listitem')
      .filter({ hasText: 'Call new leads' })
      .dragTo(done);
    await expect(done).toContainText('Call new leads');
  });

  test('priorities survive a reload', async ({ page }) => {
    // Known gap: the page itself says the list is not saved.
    test.fail();
    const list = page.getByRole('list', { name: 'Priorities' });
    const target = list.getByText('Reply to supplier quotes');
    await list.getByText('Archive closed orders').hover();
    await page.mouse.down();
    await target.hover();
    await target.hover();
    await page.mouse.up();
    const first = list.getByRole('listitem').first();
    await expect(first).toHaveText('Archive closed orders');

    await page.reload();
    await expect(first).toHaveText('Archive closed orders');
  });

  test('export the board as PDF', async () => {
    test.skip('Not implemented yet');
  });
});

test('the sales report loads', async ({ page }) => {
  // The report takes about 3 seconds: triple the timeout.
  test.slow();
  await signIn(page, {
    email: 'admin@orderly.test',
    password: 'orderly123',
  });
  await page.goto('/dashboard');
  await expect(
    page.getByRole('table', { name: 'Sales by category' }),
  ).toBeVisible();
});
