import { test as base, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';
import { TasksBoardPage } from './pages/tasks-board.page';

type Fixtures = { tasksBoard: TasksBoardPage };

// tasksBoard: a manager, signed in to a fresh workspace,
// with the tasks board open.
export const test = base.extend<Fixtures>({
  tasksBoard: async ({ page, request }, use) => {
    const users = await createWorkspace(request);
    await signIn(page, users.manager);
    const board = new TasksBoardPage(page);
    await board.open();
    await use(board);
  },
});

export { expect };
