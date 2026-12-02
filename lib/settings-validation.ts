import { DEFAULT_SETTINGS } from '@/constants/settings';
import type { ColorScheme, Language, Settings, WeekStart } from '@/types/settings';

const COLOR_SCHEMES: readonly ColorScheme[] = ['light', 'dark', 'system'];
const LANGUAGES: readonly Language[] = ['en', 'pt-BR', 'system'];
const WEEK_STARTS: readonly WeekStart[] = [0, 1];

export function isColorScheme(value: unknown): value is ColorScheme {
  return typeof value === 'string' && COLOR_SCHEMES.includes(value as ColorScheme);
}

export function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && LANGUAGES.includes(value as Language);
}

export function isWeekStart(value: unknown): value is WeekStart {
  return typeof value === 'number' && WEEK_STARTS.includes(value as WeekStart);
}

/**
 * Validates persisted settings and fills missing/invalid fields with defaults.
 * Unknown extra keys are discarded. Pure: safe to unit test without React Native.
 */
export function parseSettings(value: unknown): Settings {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return DEFAULT_SETTINGS;
  }

  const record = value as Record<string, unknown>;
  return {
    colorScheme: isColorScheme(record.colorScheme)
      ? record.colorScheme
      : DEFAULT_SETTINGS.colorScheme,
    language: isLanguage(record.language) ? record.language : DEFAULT_SETTINGS.language,
    weekStartsOn: isWeekStart(record.weekStartsOn)
      ? record.weekStartsOn
      : DEFAULT_SETTINGS.weekStartsOn,
  };
}
