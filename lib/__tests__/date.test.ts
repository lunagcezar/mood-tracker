import { describe, expect, it } from 'vitest';

import {
  addDays,
  dateToString,
  extractDateFromLegacyId,
  getCalendarDays,
  getMonthName,
  getStartOfWeek,
  getTodayString,
  isValidDateString,
  parseDateString,
  stringToDate,
} from '@/lib/date';
import type { DateString } from '@/types/date';

const d = (value: string) => value as DateString;

describe('date helpers', () => {
  it('accepts real calendar dates only', () => {
    expect(isValidDateString('2024-02-29')).toBe(true);
    expect(isValidDateString('2023-02-29')).toBe(false);
    expect(isValidDateString('2024-13-01')).toBe(false);
    expect(isValidDateString('2024-04-31')).toBe(false);
    expect(isValidDateString('not-a-date')).toBe(false);
  });

  it('parses dates at noon to avoid DST day shifts', () => {
    const parsed = parseDateString('2026-10-18');
    expect(parsed?.getHours()).toBe(12);
    expect(dateToString(parsed as Date)).toBe('2026-10-18');
  });

  it('round-trips local dates', () => {
    const today = getTodayString();
    expect(dateToString(stringToDate(today))).toBe(today);
  });

  it('adds days across month and year boundaries', () => {
    expect(addDays(d('2026-12-31'), 1)).toBe('2027-01-01');
    expect(addDays(d('2024-02-28'), 1)).toBe('2024-02-29');
  });

  it('computes the start of week for Sunday and Monday conventions', () => {
    const wednesday = new Date(2026, 6, 1, 12);
    expect(getStartOfWeek(wednesday, 1)).toBe('2026-06-29');
    expect(getStartOfWeek(wednesday, 0)).toBe('2026-06-28');
  });

  it('builds 42 calendar cells with the correct leap-year day count', () => {
    const february = getCalendarDays(2024, 1);
    expect(february).toHaveLength(42);
    expect(february.filter((day) => day.day !== null)).toHaveLength(29);
  });

  it('localizes month names with the requested locale', () => {
    expect(getMonthName(2026, 0, 'en')).toMatch(/january/i);
    expect(getMonthName(2026, 0, 'pt-BR')).toMatch(/janeiro/i);
  });

  it('extracts dates from legacy identifiers only when valid', () => {
    expect(extractDateFromLegacyId('mood-20260724-ab12c')).toBe(d('2026-07-24'));
    expect(extractDateFromLegacyId('mood-20260231-ab12c')).toBeNull();
    expect(extractDateFromLegacyId('mood:2026-07-24')).toBeNull();
  });
});
