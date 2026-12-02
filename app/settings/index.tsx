import { useQueryClient } from '@tanstack/react-query';
import * as DocumentPicker from 'expo-document-picker';
import { File as ExpoFile } from 'expo-file-system';
import { Stack } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Platform, Share, View } from 'react-native';

import { Button } from '@/components/ui/core/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/core/card';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/core/dialog';
import { ScreenContainer } from '@/components/ui/core/screen-container';
import { Text } from '@/components/ui/core/text';
import SettingsPressable from '@/components/ui/features/settings/settings-pressable';
import { SettingsRadioGroup } from '@/components/ui/features/settings/settings-radio-group/settings-radio-group';
import { COLOR_SCHEME_OPTIONS, LANGUAGE_OPTIONS, WEEK_START_OPTIONS } from '@/constants/settings';
import { useSettings } from '@/contexts/settings';
import { useSettingsDialog } from '@/hooks/use-settings-dialog';
import { moodKeys } from '@/hooks/use-tanstack';
import { useTranslation } from '@/hooks/use-translation';
import { getTodayString } from '@/lib/date';
import {
  exportMoodEntries,
  importMoodEntries,
  InvalidMoodImportError,
  serializeMoodExport,
  type MoodImportResult,
} from '@/lib/mood-repository';
import { getColorSchemeLabelKey, getLanguageLabelKey, getWeekStartLabelKey } from '@/lib/settings';

function downloadOnWeb(contents: string, filename: string): void {
  const blob = new Blob([contents], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

export default function SettingsIndex() {
  const {
    settings,
    isHydrated,
    hasLoadError,
    updateColorScheme,
    updateLanguage,
    updateWeekStartsOn,
  } = useSettings();
  const {
    openDialog,
    setOpenDialog,
    tempColorScheme,
    setTempColorScheme,
    tempLanguage,
    setTempLanguage,
    tempWeekStartsOn,
    setTempWeekStartsOn,
  } = useSettingsDialog();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [isExporting, setIsExporting] = useState(false);
  const [hasExportError, setHasExportError] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importResult, setImportResult] = useState<MoodImportResult | null>(null);
  const [importErrorKey, setImportErrorKey] = useState<
    'errors.importFailed' | 'errors.importInvalid' | null
  >(null);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [hasSettingsSaveError, setHasSettingsSaveError] = useState(false);

  const screenOptions = {
    title: t('screens.settings'),
  };

  const persistSetting = async (save: () => Promise<void>) => {
    if (isSavingSettings) return;

    setIsSavingSettings(true);
    setHasSettingsSaveError(false);
    try {
      await save();
      setOpenDialog(null);
    } catch {
      setHasSettingsSaveError(true);
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleSaveColorScheme = () => persistSetting(() => updateColorScheme(tempColorScheme));

  const handleSaveLanguage = () => persistSetting(() => updateLanguage(tempLanguage));

  const handleSaveWeekStart = () => persistSetting(() => updateWeekStartsOn(tempWeekStartsOn));

  const handleExport = async () => {
    if (isExporting) return;

    setIsExporting(true);
    setHasExportError(false);
    try {
      const payload = await exportMoodEntries();
      const contents = serializeMoodExport(payload);
      const filename = `mood-tracker-${getTodayString()}.json`;

      if (Platform.OS === 'web') {
        downloadOnWeb(contents, filename);
      } else {
        await Share.share({ message: contents, title: filename });
      }
    } catch {
      setHasExportError(true);
    } finally {
      setIsExporting(false);
    }
  };

  const handleImport = async () => {
    if (isImporting) return;

    setIsImporting(true);
    setImportResult(null);
    setImportErrorKey(null);
    try {
      const picked = await DocumentPicker.getDocumentAsync({
        type: ['application/json', 'text/json', 'text/plain'],
        copyToCacheDirectory: true,
      });
      if (picked.canceled) return;

      const asset = picked.assets[0];
      if (!asset) return;

      const contents = asset.file ? await asset.file.text() : await new ExpoFile(asset.uri).text();
      const result = await importMoodEntries(contents);
      setImportResult(result);
      await queryClient.invalidateQueries({ queryKey: moodKeys.all });
    } catch (error) {
      setImportErrorKey(
        error instanceof InvalidMoodImportError ? 'errors.importInvalid' : 'errors.importFailed',
      );
    } finally {
      setIsImporting(false);
    }
  };

  if (!isHydrated) {
    return (
      <ScreenContainer>
        <Stack.Screen options={screenOptions} />
        <View className="flex-1 items-center justify-center gap-4">
          <ActivityIndicator />
          <Text variant="muted">{t('settings.loading')}</Text>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scrollable>
      <Stack.Screen options={screenOptions} />

      {hasLoadError ? (
        <Text className="text-destructive" accessibilityLiveRegion="polite">
          {t('errors.settingsLoadFailed')}
        </Text>
      ) : null}

      {hasSettingsSaveError ? (
        <Text className="text-destructive" accessibilityLiveRegion="polite">
          {t('errors.settingsSaveFailed')}
        </Text>
      ) : null}

      <SettingsPressable
        label={t('settings.colorScheme')}
        value={t(getColorSchemeLabelKey(settings.colorScheme))}
        onPress={() => {
          setTempColorScheme(settings.colorScheme);
          setOpenDialog('colorScheme');
        }}
      />

      <SettingsPressable
        label={t('settings.language')}
        value={t(getLanguageLabelKey(settings.language))}
        onPress={() => {
          setTempLanguage(settings.language);
          setOpenDialog('language');
        }}
      />

      <SettingsPressable
        label={t('settings.weekStartsOn')}
        value={t(getWeekStartLabelKey(settings.weekStartsOn))}
        onPress={() => {
          setTempWeekStartsOn(settings.weekStartsOn);
          setOpenDialog('weekStart');
        }}
      />

      <Card>
        <CardHeader>
          <CardTitle>{t('settings.dataAndPrivacy')}</CardTitle>
        </CardHeader>
        <CardContent className="gap-4">
          <SettingsPressable
            label={t('settings.exportData')}
            description={t('settings.exportDescription')}
            disabled={isExporting || isImporting}
            onPress={() => void handleExport()}
          />
          <SettingsPressable
            label={isImporting ? t('settings.importing') : t('settings.importData')}
            description={t('settings.importDescription')}
            disabled={isExporting || isImporting}
            onPress={() => void handleImport()}
          />
          {hasExportError ? (
            <Text className="text-destructive" accessibilityLiveRegion="polite">
              {t('errors.exportFailed')}
            </Text>
          ) : null}
          {importErrorKey ? (
            <Text className="text-destructive" accessibilityLiveRegion="polite">
              {t(importErrorKey)}
            </Text>
          ) : null}
          {importResult ? (
            <Text variant="muted" accessibilityLiveRegion="polite">
              {t('settings.imported')}: {importResult.imported} · {t('settings.skippedExisting')}:{' '}
              {importResult.skippedExisting} · {t('settings.skippedInvalid')}:{' '}
              {importResult.skippedInvalid}
            </Text>
          ) : null}
          <Text variant="muted">{t('settings.privacyNotice')}</Text>
        </CardContent>
      </Card>

      <Dialog
        open={openDialog === 'colorScheme'}
        onOpenChange={(open) => !open && setOpenDialog(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('settings.colorScheme')}</DialogTitle>
            <DialogDescription>{t('settings.chooseColorScheme')}</DialogDescription>
          </DialogHeader>

          <SettingsRadioGroup
            value={tempColorScheme}
            options={COLOR_SCHEME_OPTIONS}
            onValueChange={setTempColorScheme}
          />

          {hasSettingsSaveError ? (
            <Text className="text-destructive" accessibilityLiveRegion="polite">
              {t('errors.settingsSaveFailed')}
            </Text>
          ) : null}
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" onPress={() => setOpenDialog(null)}>
                <Text>{t('actions.cancel')}</Text>
              </Button>
            </DialogClose>
            <Button onPress={() => void handleSaveColorScheme()} disabled={isSavingSettings}>
              <Text>{isSavingSettings ? t('editor.saving') : t('actions.save')}</Text>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={openDialog === 'language'}
        onOpenChange={(open) => !open && setOpenDialog(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('settings.language')}</DialogTitle>
            <DialogDescription>{t('settings.chooseLanguage')}</DialogDescription>
          </DialogHeader>

          <SettingsRadioGroup
            value={tempLanguage}
            options={LANGUAGE_OPTIONS}
            onValueChange={setTempLanguage}
          />

          {hasSettingsSaveError ? (
            <Text className="text-destructive" accessibilityLiveRegion="polite">
              {t('errors.settingsSaveFailed')}
            </Text>
          ) : null}
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" onPress={() => setOpenDialog(null)}>
                <Text>{t('actions.cancel')}</Text>
              </Button>
            </DialogClose>
            <Button onPress={() => void handleSaveLanguage()} disabled={isSavingSettings}>
              <Text>{isSavingSettings ? t('editor.saving') : t('actions.save')}</Text>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={openDialog === 'weekStart'}
        onOpenChange={(open) => !open && setOpenDialog(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('settings.weekStartsOn')}</DialogTitle>
            <DialogDescription>{t('settings.chooseWeekStartsOn')}</DialogDescription>
          </DialogHeader>

          <SettingsRadioGroup
            value={tempWeekStartsOn}
            options={WEEK_START_OPTIONS}
            onValueChange={setTempWeekStartsOn}
          />

          {hasSettingsSaveError ? (
            <Text className="text-destructive" accessibilityLiveRegion="polite">
              {t('errors.settingsSaveFailed')}
            </Text>
          ) : null}
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" onPress={() => setOpenDialog(null)}>
                <Text>{t('actions.cancel')}</Text>
              </Button>
            </DialogClose>
            <Button onPress={() => void handleSaveWeekStart()} disabled={isSavingSettings}>
              <Text>{isSavingSettings ? t('editor.saving') : t('actions.save')}</Text>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ScreenContainer>
  );
}
