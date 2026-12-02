import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { useMoodEntries } from '@/hooks/use-tanstack';
import { useToday } from '@/hooks/use-today';
import { useTranslation } from '@/hooks/use-translation';
import { getCalendarDays, getMonthName, stringToDate } from '@/lib/date';
import type { DateString } from '@/types/date';
import type { MoodEntry } from '@/types/mood';

type CalendarView = {
  year: number;
  month: number;
};

export function useCalendarIndex() {
  const moodData = useMoodEntries();
  const today = useToday();
  const { language } = useTranslation();

  const [view, setView] = useState<CalendarView>(() => {
    const initial = stringToDate(today);
    return { year: initial.getFullYear(), month: initial.getMonth() };
  });
  const [selectedDateString, setSelectedDateString] = useState<DateString>(today);
  const previousTodayRef = useRef(today);

  useEffect(() => {
    if (selectedDateString === previousTodayRef.current) {
      setSelectedDateString(today);
    }
    previousTodayRef.current = today;
  }, [today, selectedDateString]);

  const moodByDate = useMemo(() => {
    return (moodData.data ?? []).reduce<Partial<Record<DateString, MoodEntry>>>((acc, entry) => {
      acc[entry.entryDate] = entry;
      return acc;
    }, {});
  }, [moodData.data]);

  const calendarDays = useMemo(
    () => getCalendarDays(view.year, view.month),
    [view.year, view.month],
  );

  /** Pure updater: changing month never triggers a second setState. */
  const changeMonth = useCallback((offset: number) => {
    setView((previous) => {
      const next = new Date(previous.year, previous.month + offset, 1, 12);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  }, []);

  const monthName = useMemo(
    () => getMonthName(view.year, view.month, language),
    [view.year, view.month, language],
  );

  const selectDate = useCallback((dateString: DateString) => {
    setSelectedDateString(dateString);
  }, []);

  const goToDate = useCallback((dateString: DateString) => {
    const target = stringToDate(dateString);
    setView({ year: target.getFullYear(), month: target.getMonth() });
  }, []);

  return {
    moodByDate,
    calendarDays,
    changeMonth,
    monthName,
    currentYear: view.year,
    currentMonth: view.month,
    selectedDateString,
    selectDate,
    goToDate,
    selectedMood: selectedDateString ? (moodByDate[selectedDateString] ?? null) : null,
    today,
    isLoading: moodData.isLoading,
    isError: moodData.isError,
    refetch: moodData.refetch,
  };
}
