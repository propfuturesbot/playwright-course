import { test, expect } from './fixtures';
import { DatePicker } from './pages/date-picker';

// The one test that proves the new page object works.
test('picks a due date two months ahead', async ({
  dueDate,
}) => {
  await dueDate.pick('2026-03-20');

  await expect(dueDate.dialog).toBeHidden();
  await expect(dueDate.field).toHaveValue(
    DatePicker.longDate('2026-03-20'),
  );
  await expect(dueDate.field).toHaveAttribute(
    'data-value',
    '2026-03-20',
  );
});
