import { Link, Stack } from 'expo-router';

import { ScreenContainer } from '@/components/ui/core/screen-container';
import { Text } from '@/components/ui/core/text';
import { useTranslation } from '@/hooks/use-translation';

export default function NotFoundScreen() {
  const { t } = useTranslation();

  return (
    <ScreenContainer>
      <Stack.Screen options={{ title: t('notFound.title') }} />
      <Text variant="h3">{t('notFound.description')}</Text>
      <Link href="/">
        <Text className="text-primary underline">{t('notFound.goHome')}</Text>
      </Link>
    </ScreenContainer>
  );
}
