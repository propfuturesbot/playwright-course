import { test, expect } from './fixtures';

test('TASKS-01 drag a card from To do to Done', async ({
  tasksBoard,
}) => {
  await expect(tasksBoard.heading).toBeVisible();

  await tasksBoard.drag('Call new leads', 'Done');

  await expect(
    tasksBoard.column('Done').getByText('Call new leads'),
  ).toBeVisible();
  await expect(tasksBoard.count('Done')).toHaveText('4 tasks');
  await expect(tasksBoard.count('To do')).toHaveText('2 tasks');
});
