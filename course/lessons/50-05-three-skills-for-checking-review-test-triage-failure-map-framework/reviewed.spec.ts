import { test, expect } from './fixtures';

// TASKS-01 after review: wait for the save, reload, and check
// again, so the test proves the move was saved, not only drawn.
// "4 tasks": the seed has 3 tasks per column.
test('TASKS-01 a dragged card stays in Done', async ({
  tasksBoard,
}) => {
  const { page } = tasksBoard;
  const saved = page.waitForResponse('**/api/tasks/reorder');
  await tasksBoard.drag('Call new leads', 'Done');
  expect((await saved).status()).toBe(200);

  await page.reload();

  await expect(
    tasksBoard.column('Done').getByText('Call new leads'),
  ).toBeVisible();
  await expect(tasksBoard.count('Done')).toHaveText('4 tasks');
});

// The check can fail: when the save is refused, the reload
// shows the card back in To do.
test('a refused save does not survive a reload', async ({
  tasksBoard,
}) => {
  const { page } = tasksBoard;
  await page.route('**/api/tasks/reorder', (route) =>
    route.fulfill({ status: 500 }),
  );
  const saved = page.waitForResponse('**/api/tasks/reorder');
  await tasksBoard.drag('Call new leads', 'Done');
  expect((await saved).status()).toBe(500);

  await page.reload();

  await expect(tasksBoard.count('Done')).toHaveText('3 tasks');
  await expect(
    tasksBoard.column('To do').getByText('Call new leads'),
  ).toBeVisible();
});
