import type { ColorScheme, Language, Settings, SettingsOption, WeekStart } from '@/types/settings';

export const SETTINGS_KEY = 'settings';

export const DEFAULT_SETTINGS: Settings = {
  colorScheme: 'system',
  language: 'system',
  weekStartsOn: 1,
};

export const COLOR_SCHEME_OPTIONS: SettingsOption<ColorScheme>[] = [
  { value: 'light', labelKey: 'settings.light' },
  { value: 'dark', labelKey: 'settings.dark' },
  { value: 'system', labelKey: 'settings.useSystemSettings' },
];

export const LANGUAGE_OPTIONS: SettingsOption<Language>[] = [
  { value: 'en', labelKey: 'settings.english' },
  { value: 'pt-BR', labelKey: 'settings.portugueseBrazil' },
  { value: 'system', labelKey: 'settings.useSystemSettings' },
];

export const WEEK_START_OPTIONS: SettingsOption<WeekStart>[] = [
  { value: 1, labelKey: 'settings.monday' },
  { value: 0, labelKey: 'settings.sunday' },
];
