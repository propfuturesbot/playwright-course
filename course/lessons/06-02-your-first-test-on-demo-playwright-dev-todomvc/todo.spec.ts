import { test, expect } from '@playwright/test';

test('add a to-do item', { tag: '@external' }, async ({ page }) => {
  // Go: open the page.
  await page.goto('https://demo.playwright.dev/todomvc');

  // Do: type a to-do and press Enter.
  const newTodo = page.getByRole('textbox', {
    name: 'What needs to be done?',
  });
  await newTodo.fill('Buy milk');
  await newTodo.press('Enter');

  // Check: the item is in the list, and the counter agrees.
  await expect(page.getByText('Buy milk')).toBeVisible();
  await expect(page.getByTestId('todo-count')).toHaveText(
    '1 item left',
  );
});
