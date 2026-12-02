import { addDays, getStartOfWeek } from '@/lib/date';
import { calculateAverage } from '@/lib/math';
import type { MoodEntry } from '@/types/mood';

export type WeekStartsOn = 0 | 1;

export type MoodStatistics = {
  yearAverage: number | null;
  monthAverage: number | null;
  weekAverage: number | null;
  weekStart: string;
  weekEndExclusive: string;
};

/**
 * Computes independent year, month and week averages from an entry list.
 *
 * The week window is [weekStart, weekEndExclusive) and does not depend on the
 * month or year filters. That fixes the previous bug where days from the
 * previous month/year were dropped from the current week.
 *
 * Default week start is Monday (ISO-8601); see `docs/data-model.md`.
 */
export function computeMoodStatistics(
  entries: readonly MoodEntry[],
  now: Date = new Date(),
  weekStartsOn: WeekStartsOn = 1,
): MoodStatistics {
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const weekStart = getStartOfWeek(now, weekStartsOn);
  const weekEndExclusive = addDays(weekStart, 7);

  const yearRatings: number[] = [];
  const monthRatings: number[] = [];
  const weekRatings: number[] = [];

  for (const entry of entries) {
    const [year, month] = entry.entryDate.split('-').map(Number);

    if (year === currentYear) {
      yearRatings.push(entry.dayRating);

      if (month - 1 === currentMonth) {
        monthRatings.push(entry.dayRating);
      }
    }

    if (entry.entryDate >= weekStart && entry.entryDate < weekEndExclusive) {
      weekRatings.push(entry.dayRating);
    }
  }

  return {
    yearAverage: calculateAverage(yearRatings),
    monthAverage: calculateAverage(monthRatings),
    weekAverage: calculateAverage(weekRatings),
    weekStart,
    weekEndExclusive,
  };
}
