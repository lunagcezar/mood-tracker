import { Stack, useLocalSearchParams } from 'expo-router';

import { ScreenContainer } from '@/components/ui/core/screen-container';
import MoodEditor from '@/components/ui/shared/mood-editor';
import { useTranslation } from '@/hooks/use-translation';

export default function MainEdit() {
  const params = useLocalSearchParams<{ entryId?: string | string[] }>();
  const entryId = Array.isArray(params.entryId) ? params.entryId[0] : params.entryId;
  const { t } = useTranslation();

  const screenOptions = {
    title: t('screens.editEntry'),
  };

  return (
    <ScreenContainer scrollable contentContainerClassName="gap-8">
      <Stack.Screen options={screenOptions} />
      <MoodEditor mode="edit" entryId={entryId} />
    </ScreenContainer>
  );
}
