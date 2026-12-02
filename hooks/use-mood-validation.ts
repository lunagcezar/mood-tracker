import { useCallback, useMemo } from 'react';

import { useMoodEntries } from '@/hooks/use-tanstack';
import { useToday } from '@/hooks/use-today';
import {
  validateEntryDate,
  validateMoodRating,
  type MoodValidationResult,
} from '@/lib/mood-validation';
import type { DateString } from '@/types/date';

export function useMoodValidation() {
  const moodData = useMoodEntries();
  const today = useToday();

  const existingDates = useMemo(
    () => new Set((moodData.data ?? []).map((entry) => entry.entryDate)),
    [moodData.data],
  );

  const validateDate = useCallback(
    (dateString: DateString): MoodValidationResult =>
      validateEntryDate(dateString, existingDates, today),
    [existingDates, today],
  );

  const validateRating = useCallback(
    (rating: number): MoodValidationResult => validateMoodRating(rating),
    [],
  );

  return {
    existingDates,
    validateDate,
    validateRating,
    isLoading: moodData.isLoading,
    isError: moodData.isError,
    refetch: moodData.refetch,
  };
}
