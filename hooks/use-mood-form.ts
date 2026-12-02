import { useCallback, useState } from 'react';

import { DEFAULT_MOOD_RATING } from '@/constants/mood';
import { getTodayString } from '@/lib/date';
import type { DateString } from '@/types/date';

export function useMoodForm(initialDate?: DateString) {
  const [dayRating, setDayRating] = useState<number>(DEFAULT_MOOD_RATING);
  const [dayDetails, setDayDetails] = useState('');
  const [selectedDateString, setSelectedDateString] = useState<DateString>(
    initialDate ?? getTodayString(),
  );

  const resetForm = useCallback(() => {
    setDayRating(DEFAULT_MOOD_RATING);
    setDayDetails('');
    setSelectedDateString(getTodayString());
  }, []);

  return {
    dayRating,
    setDayRating,
    dayDetails,
    setDayDetails,
    selectedDateString,
    setSelectedDateString,
    resetForm,
  };
}
