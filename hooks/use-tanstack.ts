import { useMutation, useQuery, useQueryClient, type UseQueryOptions } from '@tanstack/react-query';

import {
  createMoodEntry,
  deleteMoodEntry,
  getMoodEntries,
  getMoodEntry,
  updateMoodEntry,
  type MoodEntryUpdate,
} from '@/lib/mood-repository';
import type { MoodEntry, MoodEntryInput } from '@/types/mood';

export const moodKeys = {
  all: ['mood'] as const,
  entries: ['mood', 'entries'] as const,
  entry: (id: string) => ['mood', 'entry', id] as const,
};

export function useMoodEntries(
  options?: Omit<UseQueryOptions<MoodEntry[], Error>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: moodKeys.entries,
    queryFn: getMoodEntries,
    ...options,
  });
}

export function useMoodEntry(
  id: string | undefined,
  options?: Omit<UseQueryOptions<MoodEntry | null, Error>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: moodKeys.entry(id ?? ''),
    queryFn: () => getMoodEntry(id as string),
    enabled: Boolean(id),
    ...options,
  });
}

function useInvalidateMood() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: moodKeys.all });
}

export function useCreateMoodEntry(onSuccess?: (entry: MoodEntry) => void) {
  const invalidate = useInvalidateMood();

  return useMutation({
    mutationFn: (input: MoodEntryInput) => createMoodEntry(input),
    onSuccess: async (entry) => {
      await invalidate();
      onSuccess?.(entry);
    },
  });
}

export function useUpdateMoodEntry(onSuccess?: (entry: MoodEntry) => void) {
  const invalidate = useInvalidateMood();

  return useMutation({
    mutationFn: ({ id, changes }: { id: string; changes: MoodEntryUpdate }) =>
      updateMoodEntry(id, changes),
    onSuccess: async (entry) => {
      await invalidate();
      onSuccess?.(entry);
    },
  });
}

export function useDeleteMoodEntry(onSuccess?: (id: string) => void) {
  const invalidate = useInvalidateMood();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteMoodEntry(id),
    onSuccess: async (_data, id) => {
      queryClient.removeQueries({ queryKey: moodKeys.entry(id) });
      await invalidate();
      onSuccess?.(id);
    },
  });
}
