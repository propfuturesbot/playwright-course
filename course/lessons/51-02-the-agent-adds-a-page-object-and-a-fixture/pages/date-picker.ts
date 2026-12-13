import { expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';

const longDate = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
});
const monthName = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'long',
  timeZone: 'UTC',
});

// The calendar date picker on the order form ("Due date").
export class DatePicker {
  readonly field: Locator;
  readonly openButton: Locator;
  readonly dialog: Locator;
  readonly grid: Locator;
  readonly nextMonth: Locator;
  readonly previousMonth: Locator;

  // Locators are assigned in the constructor, not as field
  // initialisers (Playwright 1.65: useDefineForClassFields).
  constructor(page: Page, label: string) {
    this.field = page.getByRole('textbox', { name: label });
    this.openButton = page.getByRole('button', {
      name: 'Open calendar',
    });
    this.dialog = page.getByRole('dialog', {
      name: 'Choose date',
    });
    this.grid = this.dialog.getByRole('grid');
    this.nextMonth = this.dialog.getByRole('button', {
      name: 'Next month',
    });
    this.previousMonth = this.dialog.getByRole('button', {
      name: 'Previous month',
    });
  }

  // iso is YYYY-MM-DD. Moves forward month by month, then
  // clicks the day by its accessible name.
  async pick(iso: string): Promise<void> {
    const day = new Date(`${iso}T00:00:00Z`);
    await this.openButton.click();
    await expect(this.grid).toBeVisible();
    // The grid is named after the month it shows.
    const target = this.dialog.getByRole('grid', {
      name: monthName.format(day),
    });
    for (let step = 0; step < 24; step++) {
      if ((await target.count()) > 0) break;
      await this.nextMonth.click();
    }
    await this.grid
      .getByRole('button', { name: longDate.format(day) })
      .click();
  }

  static longDate(iso: string): string {
    return longDate.format(new Date(`${iso}T00:00:00Z`));
  }
}
