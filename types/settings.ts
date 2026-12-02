import type { TranslationKey } from '@/constants/i18n';

export type TimestampedData = {
  id: string;
  /** ISO-8601 timestamp of the first save. */
  createdAt: string;
  /** ISO-8601 timestamp of the latest save. */
  updatedAt: string;
};

export type ColorScheme = 'light' | 'dark' | 'system';
export type Language = 'en' | 'pt-BR' | 'system';
/** 0 = Sunday, 1 = Monday (ISO-8601). */
export type WeekStart = 0 | 1;

export type SettingsOption<T> = {
  value: T;
  labelKey: TranslationKey;
};

export type Settings = {
  colorScheme: ColorScheme;
  language: Language;
  weekStartsOn: WeekStart;
};

export type SettingsContext = {
  settings: Settings;
  /** False until persisted settings have been read (or failed to read). */
  isHydrated: boolean;
  /** True when persisted settings could not be read or were invalid. */
  hasLoadError: boolean;
  updateColorScheme: (colorScheme: ColorScheme) => Promise<void>;
  updateLanguage: (language: Language) => Promise<void>;
  updateWeekStartsOn: (weekStartsOn: WeekStart) => Promise<void>;
  effectiveColorScheme: 'light' | 'dark';
  effectiveLanguage: 'en' | 'pt-BR';
};
