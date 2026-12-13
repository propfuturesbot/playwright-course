import { test, expect } from './fixtures';
import { DatePicker } from './pages/date-picker';

test('picks a due date two months ahead', async ({
  dueDate,
}) => {
  await dueDate.pick('2026-03-20');

  await expect(dueDate.dialog).toBeHidden();
  await expect(dueDate.field).toHaveAttribute(
    'data-value',
    '2026-03-20',
  );
});

// Added after review: the first version could only move
// forward, so a date in an earlier month timed out.
test('picks a date in an earlier month', async ({
  dueDate,
}) => {
  await dueDate.pick('2025-11-03');

  await expect(dueDate.field).toHaveValue(
    DatePicker.longDate('2025-11-03'),
  );
  await expect(dueDate.field).toHaveAttribute(
    'data-value',
    '2025-11-03',
  );
});
