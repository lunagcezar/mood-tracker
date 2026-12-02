import { useMoodEntry } from '@/hooks/use-tanstack';

type UseEntryLoaderParams = {
  entryId?: string;
  enabled: boolean;
};

export function useEntryLoader({ entryId, enabled }: UseEntryLoaderParams) {
  const query = useMoodEntry(enabled ? entryId : undefined);

  return {
    entry: query.data ?? null,
    isLoading: enabled && query.isLoading,
    isError: enabled && query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
