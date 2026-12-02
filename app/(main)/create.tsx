import { Stack } from 'expo-router';

import { ScreenContainer } from '@/components/ui/core/screen-container';
import MoodEditor from '@/components/ui/shared/mood-editor';
import { useTranslation } from '@/hooks/use-translation';

export default function MainCreate() {
  const { t } = useTranslation();

  const screenOptions = {
    title: t('screens.createEntry'),
  };

  return (
    <ScreenContainer scrollable contentContainerClassName="gap-8">
      <Stack.Screen options={screenOptions} />
      <MoodEditor />
    </ScreenContainer>
  );
}
