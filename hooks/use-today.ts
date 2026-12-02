import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { getTodayString } from '@/lib/date';
import type { DateString } from '@/types/date';

/**
 * Keeps "today" fresh without a permanent polling timer.
 *
 * Updates when the app returns to the foreground and schedules a single timer
 * for the next local midnight while the app stays open.
 */
export function useToday(): DateString {
  const [today, setToday] = useState<DateString>(() => getTodayString());

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout> | undefined;

    const scheduleMidnightRefresh = () => {
      if (timeout) clearTimeout(timeout);

      const now = new Date();
      const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1);

      timeout = setTimeout(() => {
        setToday(getTodayString());
        scheduleMidnightRefresh();
      }, nextMidnight.getTime() - now.getTime());
    };

    scheduleMidnightRefresh();

    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        setToday(getTodayString());
        scheduleMidnightRefresh();
      }
    });

    return () => {
      if (timeout) clearTimeout(timeout);
      subscription.remove();
    };
  }, []);

  return today;
}
