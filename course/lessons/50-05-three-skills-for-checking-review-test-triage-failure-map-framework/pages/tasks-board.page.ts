import type { Locator, Page } from '@playwright/test';

type Column = 'To do' | 'Doing' | 'Done';
const COUNT_IDS: Record<Column, string> = {
  'To do': 'column-count-todo',
  Doing: 'column-count-doing',
  Done: 'column-count-done',
};

export class TasksBoardPage {
  readonly page: Page;
  readonly heading: Locator;

  // Locators are assigned here, not as field initialisers:
  // Playwright 1.65 turned on useDefineForClassFields.
  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Tasks' });
  }

  async open(): Promise<void> {
    await this.page.goto('/tasks');
  }

  column(name: Column): Locator {
    return this.page.getByRole('list', { name, exact: true });
  }

  card(title: string): Locator {
    return this.page
      .getByRole('listitem')
      .filter({ hasText: title });
  }

  count(name: Column): Locator {
    return this.page.getByTestId(COUNT_IDS[name]);
  }

  async drag(title: string, to: Column): Promise<void> {
    await this.card(title).dragTo(this.column(to));
  }
}
