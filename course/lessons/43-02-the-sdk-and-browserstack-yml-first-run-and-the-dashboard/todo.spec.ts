import { test, expect } from '@playwright/test';

// A public page: the first BrowserStack run needs no tunnel.
// The test is ordinary Playwright; the SDK picks the browser.
test('add a to-do item', { tag: '@external' }, async ({ page }) => {
  await page.goto('https://demo.playwright.dev/todomvc');
  const newTodo = page.getByRole('textbox', {
    name: 'What needs to be done?',
  });
  await newTodo.fill('Buy milk');
  await newTodo.press('Enter');

  await expect(page.getByTestId('todo-title')).toHaveText([
    'Buy milk',
  ]);
});
