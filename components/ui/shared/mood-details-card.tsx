import { router } from 'expo-router';
import { PenSquareIcon, Trash2Icon } from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';

import { Button } from '@/components/ui/core/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/core/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/core/dialog';
import { Icon } from '@/components/ui/core/icon';
import { Text } from '@/components/ui/core/text';
import { getMoodColor } from '@/constants/mood';
import { useSettings } from '@/contexts/settings';
import { useDeleteMoodEntry } from '@/hooks/use-tanstack';
import { useTranslation } from '@/hooks/use-translation';
import { formatDateString } from '@/lib/date';
import type { DateString } from '@/types/date';
import type { MoodEntry } from '@/types/mood';

type MoodDetailsCardProps = {
  selectedMood: MoodEntry;
  selectedDateString: DateString;
};

export function MoodDetailsCard({ selectedMood, selectedDateString }: MoodDetailsCardProps) {
  const { t, language } = useTranslation();
  const { effectiveColorScheme } = useSettings();
  const [confirmDeleteOpen, setConfirmDeleteOpen] = React.useState(false);
  const deleteMutation = useDeleteMoodEntry();

  const handleEdit = () => {
    router.push({
      pathname: '/edit',
      params: { entryId: selectedMood.id },
    });
  };

  const handleDelete = () => {
    deleteMutation.mutate(selectedMood.id, {
      onSuccess: () => setConfirmDeleteOpen(false),
    });
  };

  return (
    <>
      <Card>
        <CardHeader className="flex-row items-start justify-between">
          <View className="flex-1 gap-2">
            <CardTitle>{t('details.moodDetails')}</CardTitle>
            <CardDescription>
              {formatDateString(
                selectedDateString,
                {
                  year: 'numeric',
                  month: 'numeric',
                  day: 'numeric',
                },
                language,
              )}
            </CardDescription>
          </View>
          <View className="flex-row gap-2">
            <Button
              variant="outline"
              className="aspect-square"
              onPress={handleEdit}
              disabled={deleteMutation.isPending}
              accessibilityLabel={t('accessibility.editEntry')}
            >
              <Icon as={PenSquareIcon} className="size-5" />
            </Button>
            <Button
              variant="outline"
              className="aspect-square"
              onPress={() => setConfirmDeleteOpen(true)}
              disabled={deleteMutation.isPending}
              accessibilityLabel={t('accessibility.deleteEntry')}
            >
              <Icon as={Trash2Icon} className="size-5 text-destructive" />
            </Button>
          </View>
        </CardHeader>
        <CardContent className="gap-4">
          <View className="flex-row gap-2">
            <Text className="font-bold">{t('details.rating')}</Text>
            <Text style={{ color: getMoodColor(selectedMood.dayRating, effectiveColorScheme) }}>
              {selectedMood.dayRating}/10
            </Text>
          </View>
          {selectedMood.dayDetails && (
            <View className="flex-row gap-2">
              <Text className="font-bold">{t('details.details')}</Text>
              <Text className="flex-1">{selectedMood.dayDetails}</Text>
            </View>
          )}
          {deleteMutation.isError ? (
            <Text className="text-destructive" accessibilityLiveRegion="polite">
              {t('errors.deleteFailed')}
            </Text>
          ) : null}
        </CardContent>
      </Card>

      <Dialog open={confirmDeleteOpen} onOpenChange={setConfirmDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('details.deleteConfirmTitle')}</DialogTitle>
            <DialogDescription>{t('details.deleteConfirmMessage')}</DialogDescription>
          </DialogHeader>
          {deleteMutation.isError ? (
            <Text className="text-destructive" accessibilityLiveRegion="polite">
              {t('errors.deleteFailed')}
            </Text>
          ) : null}
          <DialogFooter>
            <Button variant="outline" onPress={() => setConfirmDeleteOpen(false)}>
              <Text>{t('actions.cancel')}</Text>
            </Button>
            <Button
              variant="destructive"
              onPress={handleDelete}
              disabled={deleteMutation.isPending}
            >
              <Text>{deleteMutation.isPending ? t('actions.deleting') : t('actions.delete')}</Text>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
