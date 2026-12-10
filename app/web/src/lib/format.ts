// All formatting uses a fixed locale (en-US) and the UTC calendar, so the same
// data renders the same text on every machine and in every time zone.

const LOCALE = 'en-US';
const DAY_MS = 24 * 60 * 60 * 1000;

const dateFormat = new Intl.DateTimeFormat(LOCALE, {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

const longDateFormat = new Intl.DateTimeFormat(LOCALE, {
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
});

const monthFormat = new Intl.DateTimeFormat(LOCALE, { year: 'numeric', month: 'long', timeZone: 'UTC' });

const moneyFormat = new Intl.NumberFormat(LOCALE, { style: 'currency', currency: 'USD' });
const numberFormat = new Intl.NumberFormat(LOCALE);

function toDate(value: string | number | Date): Date | null {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** "Jan 15, 2026" */
export function formatDate(value: string | number | Date | null | undefined): string {
  if (value === null || value === undefined || value === '') return 'None';
  const date = toDate(value);
  return date ? dateFormat.format(date) : 'None';
}

/** "Thursday, January 15, 2026" */
export function formatLongDate(value: string | number | Date): string {
  const date = toDate(value);
  return date ? longDateFormat.format(date) : '';
}

/** "January 2026" */
export function formatMonth(year: number, month: number): string {
  return monthFormat.format(new Date(Date.UTC(year, month, 1)));
}

/** Integer cents to "$1,234.50" */
export function formatMoney(cents: number | null | undefined): string {
  return moneyFormat.format((cents ?? 0) / 100);
}

export function formatNumber(value: number | null | undefined): string {
  return numberFormat.format(value ?? 0);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Whole UTC days since the epoch for a timestamp. */
function utcDay(ms: number): number {
  return Math.floor(ms / DAY_MS);
}

/** Days from "now" to the due date, counted in UTC calendar days. */
export function daysUntil(due: string | number | Date, now: number): number | null {
  const date = toDate(due);
  if (!date) return null;
  return utcDay(date.getTime()) - utcDay(now);
}

/** "Due in 3 days", "Due today", "Overdue by 2 days" */
export function dueLabel(due: string | number | Date | null | undefined, now: number): string {
  if (due === null || due === undefined || due === '') return 'No due date';
  const days = daysUntil(due, now);
  if (days === null) return 'No due date';
  if (days === 0) return 'Due today';
  if (days > 0) return `Due in ${days} ${days === 1 ? 'day' : 'days'}`;
  return `Overdue by ${-days} ${days === -1 ? 'day' : 'days'}`;
}

/** "2026-01-15" for a UTC date. */
export function isoDay(year: number, month: number, day: number): string {
  return new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
}

export function capitalize(text: string): string {
  return text.length === 0 ? text : text[0].toUpperCase() + text.slice(1);
}
