import { useMemo } from 'react';

import { translations, type TranslationKey } from '@/constants/i18n';
import { useSettings } from '@/contexts/settings';

function lookup(dictionary: unknown, key: TranslationKey): string | undefined {
  let current: unknown = dictionary;

  for (const part of key.split('.')) {
    if (typeof current !== 'object' || current === null || !(part in current)) {
      return undefined;
    }
    current = (current as Record<string, unknown>)[part];
  }

  return typeof current === 'string' ? current : undefined;
}

export function useTranslation() {
  const { effectiveLanguage } = useSettings();

  const t = useMemo(() => {
    return (key: TranslationKey): string => {
      const value = lookup(translations[effectiveLanguage], key);
      if (value === undefined) {
        console.warn(`Translation key not found: ${key}`);
        return key;
      }
      return value;
    };
  }, [effectiveLanguage]);

  return { t, language: effectiveLanguage };
}
