import type { DateString } from './date';
import type { TimestampedData } from './settings';

/** Current persisted shape version. Bump when the stored model changes. */
export const MOOD_SCHEMA_VERSION = 1 as const;

/**
 * One mood entry per local calendar day.
 *
 * `id` is deterministic (`mood:YYYY-MM-DD`) so the storage key, the identifier
 * and the entry date cannot drift apart.
 */
export type MoodEntry = TimestampedData & {
  entryDate: DateString;
  dayRating: number;
  dayDetails?: string;
  schemaVersion: typeof MOOD_SCHEMA_VERSION;
};

/** Payload accepted when creating or updating an entry. */
export type MoodEntryInput = {
  entryDate: DateString;
  dayRating: number;
  dayDetails?: string;
};

/** Minimal calendar item used by the calendar renderer. */
export type MoodCalendarItem = {
  dayRating: number;
  dayDetails?: string;
  renderProps?: {
    showRating: boolean;
    backgroundColor: string;
  };
};
