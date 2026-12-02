import { describe, expect, it } from 'vitest';

import {
  MOOD_DETAILS_MAX_LENGTH,
  normalizeMoodDetails,
  validateEntryDate,
  validateMoodRating,
} from '@/lib/mood-validation';
import type { DateString } from '@/types/date';

const d = (value: string) => value as DateString;

describe('mood validation', () => {
  it('accepts integer ratings from 1 to 10', () => {
    expect(validateMoodRating(1).valid).toBe(true);
    expect(validateMoodRating(10).valid).toBe(true);
    expect(validateMoodRating(0).valid).toBe(false);
    expect(validateMoodRating(11).valid).toBe(false);
    expect(validateMoodRating(7.5).valid).toBe(false);
    expect(validateMoodRating(Number.NaN).valid).toBe(false);
  });

  it('rejects invalid and future dates', () => {
    const today = d('2026-07-24');
    expect(validateEntryDate('2026-02-30', new Set(), today).valid).toBe(false);
    expect(validateEntryDate('2026-07-25', new Set(), today).valid).toBe(false);
    expect(validateEntryDate('2026-07-24', new Set(), today).valid).toBe(true);
  });

  it('rejects duplicate dates', () => {
    const result = validateEntryDate('2026-07-24', new Set(['2026-07-24']), d('2026-07-24'));
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.error.reason).toBe('duplicateDate');
    }
  });

  it('normalizes details and enforces a length cap', () => {
    expect(normalizeMoodDetails('  hello  ')).toBe('hello');
    expect(normalizeMoodDetails('   ')).toBeUndefined();
    expect(normalizeMoodDetails(undefined)).toBeUndefined();
    expect(normalizeMoodDetails('a'.repeat(MOOD_DETAILS_MAX_LENGTH + 50))).toHaveLength(
      MOOD_DETAILS_MAX_LENGTH,
    );
  });
});
