import type { CalendarDay, DateString } from '@/types/date';

const DATE_STRING_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Parses a `YYYY-MM-DD` string into a local date at noon.
 *
 * Noon avoids the DST edge cases where local midnight can move to the previous
 * or next day. Returns `null` when the string is not a real calendar date.
 */
export function parseDateString(value: string): Date | null {
  const match = DATE_STRING_PATTERN.exec(value);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day, 12, 0, 0, 0);

  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null;
  }

  return date;
}

export function isValidDateString(value: unknown): value is DateString {
  return typeof value === 'string' && parseDateString(value) !== null;
}

export function dateToString(date: Date): DateString {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}` as DateString;
}

export function stringToDate(dateString: DateString): Date {
  return parseDateString(dateString) ?? new Date(dateString);
}

export function getTodayString(now: Date = new Date()): DateString {
  return dateToString(now);
}

export function addDays(dateString: DateString, days: number): DateString {
  const date = stringToDate(dateString);
  date.setDate(date.getDate() + days);
  return dateToString(date);
}

/**
 * Returns the first day of the week containing `date`.
 *
 * @param weekStartsOn 0 = Sunday, 1 = Monday (default, ISO-8601).
 */
export function getStartOfWeek(date: Date, weekStartsOn: 0 | 1 = 1): DateString {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
  const offset = (start.getDay() - weekStartsOn + 7) % 7;
  start.setDate(start.getDate() - offset);
  return dateToString(start);
}

export function getCalendarDays(year: number, month: number): CalendarDay[] {
  const firstDay = new Date(year, month, 1, 12);
  const lastDay = new Date(year, month + 1, 0, 12);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = firstDay.getDay();

  const days: CalendarDay[] = [];

  for (let i = 0; i < startingDayOfWeek; i++) {
    days.push({ day: null, dateString: null });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateString = dateToString(new Date(year, month, day, 12));
    days.push({ day, dateString });
  }

  const totalCells = 42;
  while (days.length < totalCells) {
    days.push({ day: null, dateString: null });
  }

  return days;
}

export function getMonthName(year: number, month: number, locale: string): string {
  return new Date(year, month, 1, 12).toLocaleString(locale, { month: 'long' });
}

export function formatDateString(
  dateString: DateString,
  options?: Intl.DateTimeFormatOptions,
  locale?: string,
): string {
  return stringToDate(dateString).toLocaleDateString(locale || 'en-US', options);
}

/**
 * Extracts the date from the legacy `mood-YYYYMMDD-random` identifier.
 * Only used by the storage migration; new entries carry `entryDate`.
 */
export function extractDateFromLegacyId(id: string): DateString | null {
  const match = /^mood-(\d{4})(\d{2})(\d{2})-/.exec(id);
  if (!match) return null;

  const candidate = `${match[1]}-${match[2]}-${match[3]}`;
  return isValidDateString(candidate) ? candidate : null;
}
