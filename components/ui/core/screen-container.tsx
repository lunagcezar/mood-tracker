import type { PropsWithChildren } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { cn } from '@/lib/utils';

type ScreenContainerProps = PropsWithChildren<{
  className?: string;
  contentContainerClassName?: string;
  scrollable?: boolean;
}>;

/**
 * Shared page shell.
 *
 * Padding lives on an inner content wrapper, never on `SafeAreaView`: the safe
 * area component writes inline padding on web and would override `p-*` classes.
 * That made the home cards touch the screen edges while other routes had padding.
 */
export function ScreenContainer({
  children,
  className,
  contentContainerClassName,
  scrollable = false,
}: ScreenContainerProps) {
  if (scrollable) {
    return (
      <SafeAreaView className={cn('flex-1', className)}>
        <ScrollView
          className="flex-1"
          contentContainerClassName={cn('gap-4 p-4 pb-8 web:my-4', contentContainerClassName)}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
        >
          {children}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1">
      <View className={cn('flex-1 gap-4 p-4 web:my-4', className, contentContainerClassName)}>
        {children}
      </View>
    </SafeAreaView>
  );
}
