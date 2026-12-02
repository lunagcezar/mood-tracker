import { memo } from 'react';
import { TouchableOpacity, View } from 'react-native';

import { Text } from '@/components/ui/core/text';
import { getTodayString } from '@/lib/date';
import { cn } from '@/lib/utils';
import type { CalendarDay, DateString } from '@/types/date';

interface CalendarDayItemProps {
  item: CalendarDay;
  onPress?: (dateString: DateString) => void;
  isSelected?: boolean;
  hasEntry?: boolean;
  showRating?: boolean;
  rating?: number;
  moodColor?: string;
  accessibilityLabel?: string;
  disableFutureDates?: boolean;
  disableDatesWithEntry?: boolean;
}

export const CalendarDayItem = memo<CalendarDayItemProps>(
  ({
    item,
    onPress,
    isSelected,
    hasEntry,
    showRating,
    rating,
    moodColor,
    accessibilityLabel,
    disableFutureDates = false,
    disableDatesWithEntry = false,
  }) => {
    if (item.day === null) {
      return <View className="aspect-square w-1/7" />;
    }

    const isFutureDate =
      disableFutureDates && item.dateString && item.dateString > getTodayString();

    const isDisabled = Boolean(isFutureDate) || Boolean(hasEntry && disableDatesWithEntry);
    const isInteractive = Boolean(onPress) && !isDisabled;

    const handlePress = () => {
      if (onPress && item.dateString && !isDisabled) {
        onPress(item.dateString);
      }
    };

    const Wrapper = isInteractive ? TouchableOpacity : View;

    return (
      <Wrapper
        onPress={isInteractive ? handlePress : undefined}
        className={cn(
          'aspect-square w-1/7 items-center justify-center gap-0.5 bg-transparent',
          isSelected && 'border-2 border-blue-500',
        )}
        style={isDisabled ? { opacity: 0.3 } : undefined}
        accessibilityRole={isInteractive ? 'button' : undefined}
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ selected: Boolean(isSelected), disabled: isDisabled }}
      >
        <Text
          className={cn(
            'text-sm font-bold',
            hasEntry && !moodColor && 'text-red-600 dark:text-red-300',
          )}
        >
          {item.day}
        </Text>
        {showRating ? (
          typeof rating !== 'undefined' ? (
            <Text style={{ color: moodColor }} className="text-xs font-bold">
              {rating}/10
            </Text>
          ) : (
            <Text className="text-xs opacity-50">-</Text>
          )
        ) : null}
      </Wrapper>
    );
  },
);

CalendarDayItem.displayName = 'CalendarDayItem';
