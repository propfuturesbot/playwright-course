import { expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';

const longDate = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
});
const monthTitle = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June', 'July',
  'August', 'September', 'October', 'November', 'December',
];

// The order form's custom calendar. It opens the calendar,
// moves month by month to the day, and waits for the field.
export class DatePicker {
  readonly field: Locator;
  readonly opener: Locator;
  readonly calendar: Locator;

  constructor(page: Page, label: string) {
    this.field = page.getByLabel(label, { exact: true });
    this.opener = page.getByRole('button', {
      name: 'Open calendar',
    });
    this.calendar = page.getByRole('dialog', {
      name: 'Choose date',
    });
  }

  // `iso` is a day such as '2026-02-03'.
  async pick(iso: string): Promise<void> {
    await this.opener.click();
    const title = this.calendar.getByText(/^[A-Z][a-z]+ \d{4}$/);
    const wanted = monthTitle.format(new Date(`${iso}T00:00:00Z`));
    for (let step = 0; step < 24; step++) {
      const shown = (await title.textContent()) ?? '';
      if (shown === wanted) break;
      const later = toMonth(shown) < iso.slice(0, 7);
      await this.calendar
        .getByRole('button', {
          name: later ? 'Next month' : 'Previous month',
        })
        .click();
      await expect(title).not.toHaveText(shown);
    }
    await this.calendar
      .getByRole('button', {
        name: longDate.format(new Date(`${iso}T00:00:00Z`)),
      })
      .click();
    await expect(this.field).toHaveAttribute('data-value', iso);
  }
}

// 'January 2026' becomes '2026-01'.
function toMonth(title: string): string {
  const [name, year] = title.split(' ');
  const month = MONTHS.indexOf(name) + 1;
  return `${year}-${String(month).padStart(2, '0')}`;
}
