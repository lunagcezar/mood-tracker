import { Stack, useRouter } from 'expo-router';
import { PlusIcon } from 'lucide-react-native';
import { ActivityIndicator, View } from 'react-native';

import { Button } from '@/components/ui/core/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/core/card';
import FAB from '@/components/ui/core/fab';
import { ScreenContainer } from '@/components/ui/core/screen-container';
import { Text } from '@/components/ui/core/text';
import { useMoodStatistics } from '@/hooks/use-mood-statistics';
import { useTranslation } from '@/hooks/use-translation';

export default function MainIndex() {
  const router = useRouter();
  const { t } = useTranslation();
  const { yearAverage, monthAverage, weekAverage, isLoading, isError, refetch } =
    useMoodStatistics();

  const screenOptions = {
    title: t('screens.moodTracker'),
  };

  const formatAverage = (average: number | null): string => {
    if (average === null) return '-';
    return average.toFixed(2);
  };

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
            {t('statistics.loadError')}
          </Text>
          <Button onPress={() => void refetch()}>
            <Text>{t('actions.retry')}</Text>
          </Button>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <Stack.Screen options={screenOptions} />
      <Card>
        <CardHeader>
          <CardTitle>{t('statistics.yearAverage')}</CardTitle>
        </CardHeader>
        <CardContent>
          <Text className="text-2xl font-bold">{formatAverage(yearAverage)}</Text>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t('statistics.monthAverage')}</CardTitle>
        </CardHeader>
        <CardContent>
          <Text className="text-2xl font-bold">{formatAverage(monthAverage)}</Text>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t('statistics.weekAverage')}</CardTitle>
        </CardHeader>
        <CardContent>
          <Text className="text-2xl font-bold">{formatAverage(weekAverage)}</Text>
        </CardContent>
      </Card>
      <FAB
        onPress={() => router.push('/create')}
        icon={PlusIcon}
        accessibilityLabel={t('screens.createEntry')}
      />
    </ScreenContainer>
  );
}
