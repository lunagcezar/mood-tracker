import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { TranslationKey } from '@/constants/i18n';
import { useEntryLoader } from '@/hooks/use-entry-loader';
import { useMoodForm } from '@/hooks/use-mood-form';
import { useMoodValidation } from '@/hooks/use-mood-validation';
import { useSubmission } from '@/hooks/use-submission';
import { DuplicateMoodEntryError } from '@/lib/mood-repository';
import type { DateString } from '@/types/date';
import type { MoodEntry } from '@/types/mood';

type UseMoodEditorParams = {
  mode?: 'create' | 'edit';
  entryId?: string;
  initialDate?: DateString;
};

export function useMoodEditor({ mode = 'create', entryId, initialDate }: UseMoodEditorParams = {}) {
  const isEditMode = mode === 'edit';
  const [validationError, setValidationError] = useState<TranslationKey | null>(null);
  const loadedEntryIdRef = useRef<string | null>(null);

  const {
    dayRating,
    setDayRating,
    dayDetails,
    setDayDetails,
    selectedDateString,
    setSelectedDateString,
  } = useMoodForm(initialDate);

  const {
    entry,
    isLoading: isLoadingEntry,
    isError: hasLoadError,
    refetch,
  } = useEntryLoader({
    entryId,
    enabled: isEditMode,
  });

  const { validateDate, validateRating, isLoading: isValidating } = useMoodValidation();

  const {
    submit,
    isSubmitting,
    isError: hasSubmitError,
    error: submitError,
    reset,
  } = useSubmission({
    mode,
    entryId,
    onSuccess: () => router.back(),
  });

  useEffect(() => {
    if (!entry || loadedEntryIdRef.current === entry.id) return;

    loadedEntryIdRef.current = entry.id;
    setDayRating(entry.dayRating);
    setDayDetails(entry.dayDetails ?? '');
    setSelectedDateString(entry.entryDate);
  }, [entry, setDayRating, setDayDetails, setSelectedDateString]);

  const isMissingEntryId = isEditMode && !entryId;
  const isNotFound = isEditMode && Boolean(entryId) && !isLoadingEntry && !hasLoadError && !entry;
  const isLoading = isEditMode ? isLoadingEntry : isValidating;

  const errorMessageKey = useMemo<TranslationKey | null>(() => {
    if (validationError) return validationError;
    if (!hasSubmitError) return null;

    if (submitError instanceof DuplicateMoodEntryError) {
      return 'errors.duplicateDate';
    }
    return isEditMode ? 'errors.updateFailed' : 'errors.saveFailed';
  }, [validationError, hasSubmitError, submitError, isEditMode]);

  const clearError = useCallback(() => {
    setValidationError(null);
    reset();
  }, [reset]);

  const handleSubmit = useCallback(async () => {
    setValidationError(null);
    reset();

    if (isEditMode) {
      if (!entryId || !entry || isLoadingEntry) return;

      const ratingValidation = validateRating(dayRating);
      if (!ratingValidation.valid) {
        setValidationError(ratingValidation.error.messageKey);
        return;
      }

      await submit({ dayRating, dayDetails }, entry.entryDate);
      return;
    }

    const ratingValidation = validateRating(dayRating);
    if (!ratingValidation.valid) {
      setValidationError(ratingValidation.error.messageKey);
      return;
    }

    const dateValidation = validateDate(selectedDateString);
    if (!dateValidation.valid) {
      setValidationError(dateValidation.error.messageKey);
      return;
    }

    await submit({ dayRating, dayDetails }, selectedDateString);
  }, [
    isEditMode,
    entryId,
    entry,
    isLoadingEntry,
    validateRating,
    dayRating,
    submit,
    dayDetails,
    validateDate,
    selectedDateString,
    reset,
  ]);

  const handleRatingChange = useCallback(
    (rating: number) => {
      setDayRating(rating);
      clearError();
    },
    [setDayRating, clearError],
  );

  const handleDetailsChange = useCallback(
    (details: string) => {
      setDayDetails(details);
      clearError();
    },
    [setDayDetails, clearError],
  );

  const handleDateChange = useCallback(
    (dateString: Parameters<typeof setSelectedDateString>[0]) => {
      setSelectedDateString(dateString);
      clearError();
    },
    [setSelectedDateString, clearError],
  );

  return {
    dayRating,
    setDayRating: handleRatingChange,
    dayDetails,
    setDayDetails: handleDetailsChange,
    selectedDateString,
    setSelectedDateString: handleDateChange,
    handleSubmit,
    isEditMode,
    isLoading,
    isSubmitting,
    isNotFound,
    isMissingEntryId,
    hasLoadError,
    refetchEntry: refetch,
    errorMessageKey,
    existingEntry: entry as MoodEntry | null,
  };
}
