import { ChevronRight } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { Text } from '@/components/ui/core/text';
import { cn } from '@/lib/utils';

type SettingPressableProps = {
  label: string;
  value?: string;
  description?: string;
  disabled?: boolean;
  onPress: () => void;
};

export function SettingsPressable({
  label,
  value,
  description,
  disabled = false,
  onPress,
}: SettingPressableProps) {
  return (
    <Pressable
      className={cn(
        'flex-row items-center justify-between rounded-lg border border-border bg-card p-4 active:opacity-70',
        disabled && 'opacity-50',
      )}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
    >
      <View className="flex-1 gap-1">
        <Text className="text-base font-medium text-foreground">{label}</Text>
        {value ? <Text className="text-sm text-muted-foreground">{value}</Text> : null}
        {description ? <Text className="text-sm text-muted-foreground">{description}</Text> : null}
      </View>
      <ChevronRight size={20} className="text-muted-foreground" />
    </Pressable>
  );
}
