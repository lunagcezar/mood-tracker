import { CalendarIcon, CheckIcon } from 'lucide-react-native';
import * as React from 'react';
import { ActivityIndicator, View } from 'react-native';

import { Button } from '@/components/ui/core/button';
import { Dialog, DialogContent, DialogHeader, DialogTrigger } from '@/components/ui/core/dialog';
import { Icon } from '@/components/ui/core/icon';
import { Slider } from '@/components/ui/core/slider';
import { Text } from '@/components/ui/core/text';
import { Textarea } from '@/components/ui/core/textarea';
import { Calendar } from '@/components/ui/shared/calendar';
import { getMoodColor, getMoodLabelKey, MAX_MOOD_RATING, MIN_MOOD_RATING } from '@/constants/mood';
import { useSettings } from '@/contexts/settings';
import { useCalendarIndex } from '@/hooks/use-calendar-index';
import { useMoodEditor } from '@/hooks/use-mood-editor';
import { useTranslation } from '@/hooks/use-translation';
import { formatDateString } from '@/lib/date';
import type { DateString } from '@/types/date';

type MoodEditorProps = {
  mode?: 'create' | 'edit';
  entryId?: string;
  initialDate?: DateString;
};

export default function MoodEditor({ mode = 'create', entryId, initialDate }: MoodEditorProps) {
  const {
    dayRating,
    setDayRating,
    dayDetails,
    setDayDetails,
    selectedDateString,
    setSelectedDateString,
    handleSubmit,
    isEditMode,
    isLoading,
    isSubmitting,
    isNotFound,
    isMissingEntryId,
    hasLoadError,
    refetchEntry,
    errorMessageKey,
  } = useMoodEditor({ mode, entryId, initialDate });

  const [showDatePicker, setShowDatePicker] = React.useState(false);
  const { moodByDate, calendarDays, changeMonth, monthName, currentYear, goToDate } =
    useCalendarIndex();
  const { effectiveColorScheme } = useSettings();
  const { t, language } = useTranslation();

  const isBusy = isLoading || isSubmitting;
  const dateLabel = formatDateString(
    selectedDateString,
    { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' },
    language,
  );

  const handleDateSelect = (dateString: DateString | null) => {
    if (!dateString) return;
    setSelectedDateString(dateString);
    setShowDatePicker(false);
  };

  if (isMissingEntryId) {
    return (
      <View className="flex-1 items-center justify-center gap-4">
        <Text variant="h3" className="text-center">
          {t('editor.missingEntryId')}
        </Text>
        <Text variant="muted" className="text-center">
          {t('editor.missingEntryIdDescription')}
        </Text>
      </View>
    );
  }

  if (hasLoadError) {
    return (
      <View className="flex-1 items-center justify-center gap-4">
        <Text variant="h3" className="text-center">
          {t('editor.loadError')}
        </Text>
        <Button onPress={() => void refetchEntry()}>
          <Text>{t('actions.retry')}</Text>
        </Button>
      </View>
    );
  }

  if (isNotFound) {
    return (
      <View className="flex-1 items-center justify-center gap-4">
        <Text variant="h3" className="text-center">
          {t('editor.entryNotFound')}
        </Text>
        <Text variant="muted" className="text-center">
          {t('editor.entryNotFoundDescription')}
        </Text>
      </View>
    );
  }

  if (isLoading && isEditMode) {
    return (
      <View className="flex-1 items-center justify-center gap-4">
        <ActivityIndicator />
        <Text variant="muted">{t('editor.loadingEntry')}</Text>
      </View>
    );
  }

  return (
    <>
      {!isEditMode ? (
        <Dialog
          onOpenChange={(open) => {
            setShowDatePicker(open);
            if (open) goToDate(selectedDateString);
          }}
          open={showDatePicker}
        >
          <DialogTrigger asChild>
            <Button
              className="gap-4"
              variant="outline"
              size="fluid"
              disabled={isBusy}
              accessibilityLabel={t('accessibility.chooseDate')}
            >
              <Icon as={CalendarIcon} className="size-6" />
              <Text className="text-lg font-semibold">{dateLabel}</Text>
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <Text>{t('editor.chooseDate')}</Text>
            </DialogHeader>
            <Calendar
              calendarDays={calendarDays}
              monthName={monthName}
              currentYear={currentYear}
              moodByDate={moodByDate}
              selectedDateString={selectedDateString}
              onDateSelect={handleDateSelect}
              onMonthChange={changeMonth}
              disableFutureDates
              disableDatesWithEntry
            />
          </DialogContent>
        </Dialog>
      ) : (
        <View className="items-center">
          <Text variant="muted">{dateLabel}</Text>
        </View>
      )}

      <Text variant="h3" className="text-center">
        {t('editor.howAreYouFeeling')}
      </Text>
      <View className="gap-4">
        <Text variant="h1" className="text-center">
          {dayRating}
        </Text>
        <Text variant="h4" className="text-center">
          {t(getMoodLabelKey(dayRating))}
        </Text>
      </View>

      <Slider
        value={dayRating}
        onValueChange={setDayRating}
        maximumValue={MAX_MOOD_RATING}
        minimumValue={MIN_MOOD_RATING}
        step={1}
        disabled={isBusy}
        accessibilityLabel={t('accessibility.moodRating')}
        accessibilityValue={{ min: MIN_MOOD_RATING, max: MAX_MOOD_RATING, now: dayRating }}
        colorScheme={effectiveColorScheme}
        thumbTintColor={getMoodColor(dayRating, effectiveColorScheme)}
        minimumTrackTintColor={getMoodColor(dayRating, effectiveColorScheme)}
        activeStepColor={getMoodColor(dayRating, effectiveColorScheme)}
      />
      <Textarea
        placeholder={t('editor.typeDetails')}
        value={dayDetails}
        onChangeText={setDayDetails}
        editable={!isBusy}
        accessibilityLabel={t('accessibility.entryDetails')}
      />

      {errorMessageKey ? (
        <Text className="text-center text-destructive" accessibilityLiveRegion="polite">
          {t(errorMessageKey)}
        </Text>
      ) : null}

      <Button
        size="fluid"
        className="mt-2 gap-2"
        onPress={() => void handleSubmit()}
        disabled={isBusy}
        accessibilityLabel={t('accessibility.saveEntry')}
      >
        <Icon as={CheckIcon} className="size-5" />
        <Text className="font-bold">
          {isSubmitting ? t('editor.saving') : t('editor.saveEntry')}
        </Text>
      </Button>
    </>
  );
}
