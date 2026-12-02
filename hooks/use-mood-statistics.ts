import { useMemo } from 'react';

import { useSettings } from '@/contexts/settings';
import { useMoodEntries } from '@/hooks/use-tanstack';
import { useToday } from '@/hooks/use-today';
import { stringToDate } from '@/lib/date';
import { computeMoodStatistics, type MoodStatistics } from '@/lib/statistics';

export function useMoodStatistics(): MoodStatistics & {
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
} {
  const moodData = useMoodEntries();
  const today = useToday();
  const { settings } = useSettings();

  const statistics = useMemo(
    () => computeMoodStatistics(moodData.data ?? [], stringToDate(today), settings.weekStartsOn),
    [moodData.data, today, settings.weekStartsOn],
  );

  return {
    ...statistics,
    isLoading: moodData.isLoading,
    isError: moodData.isError,
    refetch: moodData.refetch,
  };
}
