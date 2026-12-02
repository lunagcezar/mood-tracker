import { ChevronLeftCircleIcon, ChevronRightCircleIcon } from 'lucide-react-native';
import * as React from 'react';
import { FlatList, TouchableOpacity, View } from 'react-native';

import { CalendarDayItem } from '@/components/ui/core/calendar-day';
import { Icon } from '@/components/ui/core/icon';
import { Text } from '@/components/ui/core/text';
import { WEEKDAYS } from '@/constants/date';
import { useTranslation } from '@/hooks/use-translation';
import { formatDateString } from '@/lib/date';
import type { CalendarDay, DateString } from '@/types/date';
import type { MoodCalendarItem } from '@/types/mood';

type CalendarProps = {
  calendarDays: CalendarDay[];
  monthName: string;
  currentYear: number;
  moodByDate: Partial<Record<DateString, MoodCalendarItem>>;
  selectedDateString?: DateString | null;
  onDateSelect?: (dateString: DateString) => void;
  onMonthChange: (delta: number) => void;
  showRating?: boolean;
  disableFutureDates?: boolean;
  disableDatesWithEntry?: boolean;
};

export function Calendar({
  calendarDays,
  monthName,
  currentYear,
  moodByDate,
  selectedDateString,
  onDateSelect,
  onMonthChange,
  showRating = false,
  disableFutureDates = false,
  disableDatesWithEntry = false,
}: CalendarProps) {
  const { t, language } = useTranslation();

  const renderDay = React.useCallback(
    ({ item }: { item: CalendarDay }) => {
      const mood = item.dateString ? moodByDate[item.dateString] : undefined;
      const hasEntry = Boolean(mood);
      const isSelected = item.dateString === selectedDateString;

      const accessibilityLabel = item.dateString
        ? `${formatDateString(item.dateString, { dateStyle: 'full' }, language)}${
            mood ? `, ${mood.dayRating}/10` : ''
          }`
        : t('accessibility.calendarDay');

      return (
        <CalendarDayItem
          item={item}
          onPress={onDateSelect}
          isSelected={isSelected}
          hasEntry={hasEntry}
          showRating={showRating}
          rating={mood?.dayRating}
          moodColor={showRating && mood ? mood.renderProps?.backgroundColor : undefined}
          accessibilityLabel={accessibilityLabel}
          disableFutureDates={disableFutureDates}
          disableDatesWithEntry={disableDatesWithEntry}
        />
      );
    },
    [
      moodByDate,
      selectedDateString,
      onDateSelect,
      showRating,
      disableFutureDates,
      disableDatesWithEntry,
      language,
      t,
    ],
  );

  let daysToRender = calendarDays;

  if (calendarDays.length >= 7) {
    const lastWeek = calendarDays.slice(-7);
    if (lastWeek.every((day) => day.day === null)) {
      daysToRender = calendarDays.slice(0, -7);
    }
  }

  return (
    <View className="w-full items-center">
      <View className="w-full flex-row items-center justify-between gap-6">
        <TouchableOpacity
          onPress={() => onMonthChange(-1)}
          className="p-2"
          accessibilityRole="button"
          accessibilityLabel={t('accessibility.previousMonth')}
        >
          <Icon as={ChevronLeftCircleIcon} className="size-8" />
        </TouchableOpacity>
        <View className="flex-row gap-2">
          <Text className="text-xl font-bold">{monthName}</Text>
          <Text className="text-xl font-bold">{currentYear}</Text>
        </View>
        <TouchableOpacity
          onPress={() => onMonthChange(1)}
          className="p-2"
          accessibilityRole="button"
          accessibilityLabel={t('accessibility.nextMonth')}
        >
          <Icon as={ChevronRightCircleIcon} className="size-8" />
        </TouchableOpacity>
      </View>

      <View className="my-6 w-full flex-row">
        {WEEKDAYS.map((d) => (
          <View key={d} className="w-1/7">
            <Text className="text-center text-xs font-bold text-neutral-500">
              {t(`weekdays.${d}`)}
            </Text>
          </View>
        ))}
      </View>

      <FlatList
        data={daysToRender}
        numColumns={7}
        keyExtractor={(_, idx) => `day-${idx}`}
        renderItem={renderDay}
        scrollEnabled={false}
        className="w-full"
      />
    </View>
  );
}
