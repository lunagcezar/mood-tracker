import type { LucideIcon } from 'lucide-react-native';
import { Text, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { cn } from '@/lib/utils';

import { Icon } from './icon';

interface FABProps {
  onPress: () => void;
  icon?: LucideIcon;
  label?: string;
  accessibilityLabel?: string;
  disabled?: boolean;
  className?: string;
}

export default function FAB({
  onPress,
  icon,
  label,
  accessibilityLabel,
  disabled = false,
  className,
}: FABProps) {
  const insets = useSafeAreaInsets();

  return (
    <TouchableOpacity
      className={cn(
        'absolute flex-row items-center justify-center gap-2 rounded-full bg-neutral-800 p-4 shadow-lg dark:bg-neutral-100',
        disabled && 'opacity-50',
        className,
      )}
      style={{ bottom: 24 + insets.bottom, right: 24 + insets.right }}
      onPress={disabled ? undefined : onPress}
      activeOpacity={0.5}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
    >
      {label ? (
        <Text className="text-base font-bold text-white dark:text-neutral-900">{label}</Text>
      ) : null}
      {icon ? <Icon as={icon} className="size-6 text-white dark:text-neutral-900" /> : null}
    </TouchableOpacity>
  );
}
