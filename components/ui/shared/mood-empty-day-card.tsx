import { PlusIcon } from 'lucide-react-native';

import { Button } from '@/components/ui/core/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/core/card';
import { Icon } from '@/components/ui/core/icon';
import { Text } from '@/components/ui/core/text';
import { useTranslation } from '@/hooks/use-translation';
import { formatDateString } from '@/lib/date';
import type { DateString } from '@/types/date';

type MoodEmptyDayCardProps = {
  selectedDateString: DateString;
  canAdd: boolean;
  onAdd: () => void;
};

export function MoodEmptyDayCard({ selectedDateString, canAdd, onAdd }: MoodEmptyDayCardProps) {
  const { t, language } = useTranslation();
  const dateLabel = formatDateString(selectedDateString, { dateStyle: 'full' }, language);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('calendar.noEntry')}</CardTitle>
        <CardDescription>{dateLabel}</CardDescription>
      </CardHeader>
      <CardContent className="gap-4">
        <Text variant="muted">
          {canAdd ? t('calendar.addEntryDescription') : t('errors.futureDate')}
        </Text>
        <Button
          size="fluid"
          className="gap-2"
          onPress={onAdd}
          disabled={!canAdd}
          accessibilityLabel={t('calendar.addEntry')}
        >
          <Icon as={PlusIcon} className="size-5" />
          <Text className="font-bold">{t('calendar.addEntry')}</Text>
        </Button>
      </CardContent>
    </Card>
  );
}
