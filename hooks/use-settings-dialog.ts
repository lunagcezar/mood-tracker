import * as React from 'react';

import type { ColorScheme, Language, WeekStart } from '@/types/settings';

type SettingDialog = 'colorScheme' | 'language' | 'weekStart' | null;

export function useSettingsDialog() {
  const [openDialog, setOpenDialog] = React.useState<SettingDialog>(null);
  const [tempColorScheme, setTempColorScheme] = React.useState<ColorScheme>('system');
  const [tempLanguage, setTempLanguage] = React.useState<Language>('system');
  const [tempWeekStartsOn, setTempWeekStartsOn] = React.useState<WeekStart>(1);

  return {
    openDialog,
    setOpenDialog,
    tempColorScheme,
    setTempColorScheme,
    tempLanguage,
    setTempLanguage,
    tempWeekStartsOn,
    setTempWeekStartsOn,
  };
}
