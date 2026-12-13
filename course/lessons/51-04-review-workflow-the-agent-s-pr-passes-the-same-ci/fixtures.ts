import { test as base, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { createWorkspace } from '../_shared/workspace';
import { DatePicker } from './pages/date-picker';

type Fixtures = { dueDate: DatePicker };

// dueDate: a manager in a fresh workspace on /orders/new,
// with the browser clock fixed so "today" never moves.
export const test = base.extend<Fixtures>({
  dueDate: async ({ page, request }, use) => {
    await page.clock.setFixedTime(
      new Date('2026-01-15T10:00:00Z'),
    );
    const users = await createWorkspace(request);
    await signIn(page, users.manager);
    await page.goto('/orders/new');
    await use(new DatePicker(page, 'Due date'));
  },
});

export { expect };
