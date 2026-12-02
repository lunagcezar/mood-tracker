import { Stack, useRouter } from 'expo-router';
import * as React from 'react';
import { ActivityIndicator, View } from 'react-native';

import { Button } from '@/components/ui/core/button';
import { ScreenContainer } from '@/components/ui/core/screen-container';
import { Text } from '@/components/ui/core/text';
import { Calendar } from '@/components/ui/shared/calendar';
import { MoodDetailsCard } from '@/components/ui/shared/mood-details-card';
import { MoodEmptyDayCard } from '@/components/ui/shared/mood-empty-day-card';
import { getMoodColor } from '@/constants/mood';
import { useSettings } from '@/contexts/settings';
import { useCalendarIndex } from '@/hooks/use-calendar-index';
import { useTranslation } from '@/hooks/use-translation';
import type { DateString } from '@/types/date';
import type { MoodCalendarItem } from '@/types/mood';

export default function CalendarIndex() {
  const router = useRouter();
  const { t } = useTranslation();
  const { effectiveColorScheme } = useSettings();

  const screenOptions = {
    title: t('screens.calendar'),
  };
  const {
    moodByDate,
    calendarDays,
    changeMonth,
    monthName,
    currentYear,
    selectedDateString,
    selectDate,
    selectedMood,
    today,
    isLoading,
    isError,
    refetch,
  } = useCalendarIndex();

  const enhancedMoodByDate = React.useMemo(() => {
    return Object.entries(moodByDate).reduce<Partial<Record<DateString, MoodCalendarItem>>>(
      (acc, [date, mood]) => {
        if (!mood) return acc;
        acc[date as DateString] = {
          dayRating: mood.dayRating,
          dayDetails: mood.dayDetails,
          renderProps: {
            showRating: true,
            backgroundColor: getMoodColor(mood.dayRating, effectiveColorScheme),
          },
        };
        return acc;
      },
      {},
    );
  }, [moodByDate, effectiveColorScheme]);

  if (isLoading) {
    return (
      <ScreenContainer>
        <Stack.Screen options={screenOptions} />
        <View className="flex-1 items-center justify-center gap-4">
          <ActivityIndicator />
          <Text variant="muted">{t('statistics.loading')}</Text>
        </View>
      </ScreenContainer>
    );
  }

  if (isError) {
    return (
      <ScreenContainer>
        <Stack.Screen options={screenOptions} />
        <View className="flex-1 items-center justify-center gap-4">
          <Text variant="h3" className="text-center">
            {t('errors.loadFailed')}
          </Text>
          <Button onPress={() => void refetch()}>
            <Text>{t('actions.retry')}</Text>
          </Button>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scrollable contentContainerClassName="gap-8">
      <Stack.Screen options={screenOptions} />

      <Calendar
        calendarDays={calendarDays}
        monthName={monthName}
        currentYear={currentYear}
        moodByDate={enhancedMoodByDate}
        selectedDateString={selectedDateString}
        onDateSelect={selectDate}
        onMonthChange={changeMonth}
        showRating
      />
      <View className="gap-4">
        {selectedMood && selectedDateString ? (
          <MoodDetailsCard selectedMood={selectedMood} selectedDateString={selectedDateString} />
        ) : selectedDateString ? (
          <MoodEmptyDayCard
            selectedDateString={selectedDateString}
            canAdd={selectedDateString <= today}
            onAdd={() =>
              router.push({
                pathname: '/create',
                params: { date: selectedDateString },
              })
            }
          />
        ) : null}
      </View>
    </ScreenContainer>
  );
}
