import { test, expect } from '@playwright/test';
import { signIn } from '../_shared/sign-in';
import { demoAdmin, moveTask } from './demo-board';

// Every test in this file holds the same lock.
test.describe.configure({ lock: 'demo-board' });

test('a doing task moved to Done', async ({ page }) => {
  await signIn(page, demoAdmin);
  await moveTask(page, 'tsk_004', 'done', 99);
  try {
    await page.goto('/tasks');
    await expect(page.getByTestId('column-count-done')).toHaveText(
      '4 tasks',
    );
  } finally {
    await moveTask(page, 'tsk_004', 'doing', 0);
  }
});
