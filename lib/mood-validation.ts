import type { TranslationKey } from '@/constants/i18n';
import { MAX_MOOD_RATING, MIN_MOOD_RATING } from '@/constants/mood';
import { getTodayString, isValidDateString } from '@/lib/date';
import type { DateString } from '@/types/date';

export type MoodValidationError = {
  reason: 'invalidDate' | 'futureDate' | 'duplicateDate' | 'invalidRating';
  messageKey: TranslationKey;
};

export type MoodValidationResult = { valid: true } | { valid: false; error: MoodValidationError };

export const MOOD_DETAILS_MAX_LENGTH = 2000;

export function isValidMoodRating(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= MIN_MOOD_RATING &&
    value <= MAX_MOOD_RATING
  );
}

export function validateMoodRating(value: unknown): MoodValidationResult {
  if (!isValidMoodRating(value)) {
    return {
      valid: false,
      error: { reason: 'invalidRating', messageKey: 'errors.invalidRating' },
    };
  }
  return { valid: true };
}

export function validateEntryDate(
  value: unknown,
  existingDates: ReadonlySet<string> = new Set(),
  today: DateString = getTodayString(),
): MoodValidationResult {
  if (!isValidDateString(value)) {
    return {
      valid: false,
      error: { reason: 'invalidDate', messageKey: 'errors.invalidDate' },
    };
  }

  if (value > today) {
    return {
      valid: false,
      error: { reason: 'futureDate', messageKey: 'errors.futureDate' },
    };
  }

  if (existingDates.has(value)) {
    return {
      valid: false,
      error: { reason: 'duplicateDate', messageKey: 'errors.duplicateDate' },
    };
  }

  return { valid: true };
}

export function normalizeMoodDetails(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, MOOD_DETAILS_MAX_LENGTH);
}
