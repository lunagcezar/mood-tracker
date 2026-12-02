import { useCallback, useRef } from 'react';

import { useCreateMoodEntry, useUpdateMoodEntry } from '@/hooks/use-tanstack';
import type { DateString } from '@/types/date';

export type MoodSubmissionInput = {
  dayRating: number;
  dayDetails?: string;
};

type UseSubmissionProps = {
  mode: 'create' | 'edit';
  entryId?: string;
  onSuccess?: () => void;
};

export function useSubmission({ mode, entryId, onSuccess }: UseSubmissionProps) {
  const createMutation = useCreateMoodEntry(() => onSuccess?.());
  const updateMutation = useUpdateMoodEntry(() => onSuccess?.());
  const submittingRef = useRef(false);

  const submit = useCallback(
    async (input: MoodSubmissionInput, dateString: DateString) => {
      if (submittingRef.current) return;

      submittingRef.current = true;
      try {
        if (mode === 'edit') {
          if (!entryId) return;
          await updateMutation.mutateAsync({
            id: entryId,
            changes: { dayRating: input.dayRating, dayDetails: input.dayDetails },
          });
        } else {
          await createMutation.mutateAsync({
            entryDate: dateString,
            dayRating: input.dayRating,
            dayDetails: input.dayDetails,
          });
        }
      } catch {
        // The mutation exposes the error state; the caller keeps the form data.
      } finally {
        submittingRef.current = false;
      }
    },
    [mode, entryId, createMutation, updateMutation],
  );

  const reset = useCallback(() => {
    createMutation.reset();
    updateMutation.reset();
  }, [createMutation, updateMutation]);

  return {
    submit,
    isSubmitting: createMutation.isPending || updateMutation.isPending,
    isError: createMutation.isError || updateMutation.isError,
    error: createMutation.error ?? updateMutation.error,
    reset,
  };
}
