import { test, expect } from '@playwright/test';

test.describe('to-do list', { tag: '@external' }, () => {
  test('counts the items that are left', async ({ page }) => {
    await page.goto('https://demo.playwright.dev/todomvc');
    const newTodo = page.getByRole('textbox', {
      name: 'What needs to be done?',
    });

    await newTodo.fill('Buy milk');
    await newTodo.press('Enter');
    await newTodo.fill('Walk the dog');
    await newTodo.press('Enter');

    await expect(page.getByTestId('todo-title')).toHaveText([
      'Buy milk',
      'Walk the dog',
    ]);
    await expect(page.getByTestId('todo-count')).toHaveText(
      '2 items left',
    );
  });

  test('a finished item leaves the count', async ({ page }) => {
    await page.goto('https://demo.playwright.dev/todomvc');
    const newTodo = page.getByRole('textbox', {
      name: 'What needs to be done?',
    });

    await newTodo.fill('Buy milk');
    await newTodo.press('Enter');
    const done = page.getByRole('checkbox', {
      name: 'Toggle Todo',
    });
    await done.check();

    await expect(page.getByTestId('todo-count')).toHaveText(
      '0 items left',
    );
  });
});
