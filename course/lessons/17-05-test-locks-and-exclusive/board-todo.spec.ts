import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { demoAdmin, moveTask } from './demo-board';

test('a to-do task moved to Done', {
  lock: 'demo-board',
}, async ({ page }) => {
  await signIn(page, demoAdmin);
  await moveTask(page, 'tsk_001', 'done', 99);
  try {
    await page.goto('/tasks');
    await expect(page.getByTestId('column-count-done')).toHaveText(
      '4 tasks',
    );
  } finally {
    await moveTask(page, 'tsk_001', 'todo', 0);
  }
});
