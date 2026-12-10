import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { formatLongDate, formatMonth, isoDay } from '../lib/format';
import { Calendar, ChevronLeft, ChevronRight } from './Icons';

interface DatePickerProps {
  /** Stable id of the text field. */
  id: string;
  label: string;
  /** "YYYY-MM-DD" or "" for no date. */
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

const WEEKDAYS = [
  { short: 'Su', long: 'Sunday' },
  { short: 'Mo', long: 'Monday' },
  { short: 'Tu', long: 'Tuesday' },
  { short: 'We', long: 'Wednesday' },
  { short: 'Th', long: 'Thursday' },
  { short: 'Fr', long: 'Friday' },
  { short: 'Sa', long: 'Saturday' },
];

const DAY_MS = 24 * 60 * 60 * 1000;

function shiftDay(iso: string, days: number): string {
  return new Date(Date.parse(`${iso}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

/** Weeks of a month as rows of 7 cells; null marks a cell outside the month. */
function monthWeeks(year: number, month: number): Array<Array<string | null>> {
  const firstWeekday = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cells: Array<string | null> = [];
  for (let i = 0; i < firstWeekday; i += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) cells.push(isoDay(year, month, day));
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: Array<Array<string | null>> = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/**
 * Custom calendar date picker: a read-only text field plus an "Open calendar"
 * button that opens the "Choose date" dialog with a month grid (role="grid").
 * The button and dialog names do not repeat the field label on purpose, so
 * the label matches the text field only. Arrow keys move by day and
 * week, Page Up and Page Down by month, Escape closes.
 */
export function DatePicker({ id, label, value, onChange, error }: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const [today, setToday] = useState('');
  // The day that has the roving tabindex inside the grid.
  const [focused, setFocused] = useState('');
  // Counts up whenever keyboard focus must move to the focused day.
  const [focusTick, setFocusTick] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const view = focused || today;
  const year = Number(view.slice(0, 4));
  const month = Number(view.slice(5, 7)) - 1;

  useEffect(() => {
    if (!open) return;
    dialogRef.current?.querySelector<HTMLElement>(`[data-date="${focused}"]`)?.focus();
    // Runs when the dialog opens and when the keyboard moves the day.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, focusTick]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  const openDialog = () => {
    // The browser clock decides which day is "today".
    const now = new Date(Date.now()).toISOString().slice(0, 10);
    setToday(now);
    setFocused(value || now);
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const moveFocus = (next: string) => {
    setFocused(next);
    setFocusTick((tick) => tick + 1);
  };

  const shiftMonth = (delta: number, keyboard: boolean) => {
    const target = new Date(Date.UTC(year, month + delta, 1));
    const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
    const day = Math.min(Number(view.slice(8, 10)), lastDay);
    const next = isoDay(target.getUTCFullYear(), target.getUTCMonth(), day);
    if (keyboard) moveFocus(next);
    else setFocused(next);
  };

  const onGridKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (event.key in steps) {
      event.preventDefault();
      moveFocus(shiftDay(focused, steps[event.key]));
    } else if (event.key === 'PageUp') {
      event.preventDefault();
      shiftMonth(-1, true);
    } else if (event.key === 'PageDown') {
      event.preventDefault();
      shiftMonth(1, true);
    } else if (event.key === 'Home') {
      event.preventDefault();
      moveFocus(shiftDay(focused, -new Date(`${focused}T00:00:00Z`).getUTCDay()));
    } else if (event.key === 'End') {
      event.preventDefault();
      moveFocus(shiftDay(focused, 6 - new Date(`${focused}T00:00:00Z`).getUTCDay()));
    }
  };

  const onDialogKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close();
    } else if (event.key === 'Tab') {
      // Keep Tab inside the dialog.
      const stops = Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>('button:not([tabindex="-1"])') ?? [],
      );
      const first = stops[0];
      const last = stops[stops.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
  };

  return (
    <div className="field date-picker" ref={rootRef}>
      <label htmlFor={id}>{label}</label>
      <div className="date-picker-control">
        <input
          id={id}
          type="text"
          readOnly
          value={value ? formatLongDate(`${value}T00:00:00Z`) : ''}
          placeholder="No date chosen"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          data-value={value}
        />
        <button
          ref={triggerRef}
          type="button"
          className="button"
          aria-label="Open calendar"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => (open ? setOpen(false) : openDialog())}
        >
          <Calendar />
        </button>
        {value ? (
          <button type="button" className="button" onClick={() => onChange('')}>
            Clear date
          </button>
        ) : null}
        {open ? (
          <div
            ref={dialogRef}
            className="calendar"
            role="dialog"
            aria-modal="true"
            aria-label="Choose date"
            onKeyDown={onDialogKeyDown}
          >
            <div className="calendar-header">
              <button type="button" className="icon-button" aria-label="Previous month" onClick={() => shiftMonth(-1, false)}>
                <ChevronLeft />
              </button>
              <div id={`${id}-month`} className="calendar-month" aria-live="polite">
                {formatMonth(year, month)}
              </div>
              <button type="button" className="icon-button" aria-label="Next month" onClick={() => shiftMonth(1, false)}>
                <ChevronRight />
              </button>
            </div>
            <table role="grid" aria-labelledby={`${id}-month`} className="calendar-grid" onKeyDown={onGridKeyDown}>
              <thead>
                <tr>
                  {WEEKDAYS.map((weekday) => (
                    <th key={weekday.short} scope="col" abbr={weekday.long}>
                      {weekday.short}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {monthWeeks(year, month).map((week, weekIndex) => (
                  <tr key={weekIndex}>
                    {week.map((day, dayIndex) =>
                      day === null ? (
                        <td key={`empty-${dayIndex}`} />
                      ) : (
                        <td key={day} role="gridcell" aria-selected={day === value}>
                          <button
                            type="button"
                            className={day === value ? 'calendar-day is-selected' : 'calendar-day'}
                            data-date={day}
                            tabIndex={day === focused ? 0 : -1}
                            aria-label={formatLongDate(`${day}T00:00:00Z`)}
                            aria-current={day === today ? 'date' : undefined}
                            onClick={() => {
                              onChange(day);
                              close();
                            }}
                          >
                            {Number(day.slice(8, 10))}
                          </button>
                        </td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
      {error ? (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}
