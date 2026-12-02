import { Stack, useLocalSearchParams } from 'expo-router';

import { ScreenContainer } from '@/components/ui/core/screen-container';
import MoodEditor from '@/components/ui/shared/mood-editor';
import { useTranslation } from '@/hooks/use-translation';
import { isValidDateString } from '@/lib/date';

export default function MainCreate() {
  const params = useLocalSearchParams<{ date?: string | string[] }>();
  const dateParam = Array.isArray(params.date) ? params.date[0] : params.date;
  const initialDate = isValidDateString(dateParam) ? dateParam : undefined;
  const { t } = useTranslation();

  const screenOptions = {
    title: t('screens.createEntry'),
  };

  return (
    <ScreenContainer scrollable contentContainerClassName="gap-8">
      <Stack.Screen options={screenOptions} />
      <MoodEditor initialDate={initialDate} />
    </ScreenContainer>
  );
}
