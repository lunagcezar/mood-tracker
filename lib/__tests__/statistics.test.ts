import { describe, expect, it } from 'vitest';

import { computeMoodStatistics } from '@/lib/statistics';
import type { DateString } from '@/types/date';
import type { MoodEntry } from '@/types/mood';

function entry(entryDate: string, dayRating: number): MoodEntry {
  return {
    id: `mood:${entryDate}`,
    entryDate: entryDate as DateString,
    dayRating,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    schemaVersion: 1,
  };
}

describe('computeMoodStatistics', () => {
  it('returns null averages when there are no entries', () => {
    const result = computeMoodStatistics([], new Date(2026, 6, 1, 12));
    expect(result.yearAverage).toBeNull();
    expect(result.monthAverage).toBeNull();
    expect(result.weekAverage).toBeNull();
  });

  it('includes days from two months in the same week', () => {
    const now = new Date(2026, 11, 31, 12); // Thursday
    const entries = [entry('2026-12-31', 8), entry('2027-01-01', 4), entry('2026-12-01', 10)];

    const result = computeMoodStatistics(entries, now, 1);

    expect(result.weekStart).toBe('2026-12-28');
    expect(result.weekEndExclusive).toBe('2027-01-04');
    expect(result.weekAverage).toBe(6);
    expect(result.monthAverage).toBe(9);
    expect(result.yearAverage).toBe(9);
  });

  it('uses an independent week window at year boundaries', () => {
    const now = new Date(2027, 0, 1, 12); // Friday
    const entries = [entry('2026-12-31', 2), entry('2027-01-01', 10)];

    const result = computeMoodStatistics(entries, now, 1);

    expect(result.weekAverage).toBe(6);
    expect(result.yearAverage).toBe(10);
    expect(result.monthAverage).toBe(10);
  });

  it('supports a Sunday week start', () => {
    const now = new Date(2026, 6, 1, 12); // Wednesday
    const entries = [entry('2026-06-28', 2), entry('2026-07-01', 8)];

    expect(computeMoodStatistics(entries, now, 0).weekAverage).toBe(5);
    expect(computeMoodStatistics(entries, now, 1).weekAverage).toBe(8);
  });
});
