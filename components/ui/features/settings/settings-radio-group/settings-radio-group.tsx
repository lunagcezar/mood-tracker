import { View } from 'react-native';

import { RadioGroup, RadioGroupItem } from '@/components/ui/core/radio-group';
import { Text } from '@/components/ui/core/text';
import { useTranslation } from '@/hooks/use-translation';
import type { SettingsOption } from '@/types/settings';

type SettingRadioGroupProps<T extends string | number> = {
  value: T;
  options: SettingsOption<T>[];
  onValueChange: (value: T) => void;
};

export function SettingsRadioGroup<T extends string | number>({
  value,
  options,
  onValueChange,
}: SettingRadioGroupProps<T>) {
  const { t } = useTranslation();

  const handleChange = (rawValue: string) => {
    const nextValue = typeof value === 'number' ? Number(rawValue) : rawValue;
    onValueChange(nextValue as T);
  };

  return (
    <RadioGroup value={String(value)} onValueChange={handleChange}>
      {options.map((option) => {
        const labelId = `${option.value}-label`;
        return (
          <View key={option.value} className="flex-row items-center gap-3">
            <RadioGroupItem value={String(option.value)} aria-labelledby={labelId} />
            <Text nativeID={labelId} onPress={() => onValueChange(option.value)}>
              {t(option.labelKey)}
            </Text>
          </View>
        );
      })}
    </RadioGroup>
  );
}
