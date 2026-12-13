import type { Page } from '@playwright/test';

// The shared demo workspace: every test that signs in with
// this account sees the same task board.
export const demoAdmin = {
  email: 'admin@orderly.test',
  password: 'orderly123',
};

export async function moveTask(
  page: Page,
  id: string,
  column: 'todo' | 'doing' | 'done',
  position: number,
): Promise<void> {
  const response = await page.request.post('/api/tasks/reorder', {
    data: { id, column, position },
  });
  if (!response.ok()) {
    throw new Error(`Move failed: HTTP ${response.status()}`);
  }
}
