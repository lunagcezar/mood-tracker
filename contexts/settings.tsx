import { useColorScheme as useNativewindColorScheme } from 'nativewind';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Appearance } from 'react-native';

import { SETTINGS_KEY } from '@/constants/settings';
import { getItem } from '@/lib/async-storage';
import { getSystemLanguage, parseSettings, updateSetting } from '@/lib/settings';
import type {
  ColorScheme,
  Language,
  Settings,
  SettingsContext as SettingsContextValue,
  WeekStart,
} from '@/types/settings';

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const { setColorScheme } = useNativewindColorScheme();
  const [settings, setSettings] = useState<Settings>(() => parseSettings(null));
  const [isHydrated, setIsHydrated] = useState(false);
  const [hasLoadError, setHasLoadError] = useState(false);
  const settingsRef = useRef(settings);
  // Static rendering has no `matchMedia`, so the first client render must start
  // light to match the HTML. The effect below then reads the real preference and
  // stays subscribed. Reading `Appearance` only in the state initializer left web
  // pages stuck on a light header while NativeWind applied the dark class.
  const [systemColorScheme, setSystemColorScheme] = useState<'light' | 'dark'>('light');

  const applySettings = useCallback((next: Settings) => {
    settingsRef.current = next;
    setSettings(next);
  }, []);

  useEffect(() => {
    let isMounted = true;

    getItem<unknown>(SETTINGS_KEY)
      .then((loadedSettings) => {
        if (!isMounted) return;

        if (loadedSettings !== null) {
          applySettings(parseSettings(loadedSettings));
        }
      })
      .catch(() => {
        if (!isMounted) return;
        setHasLoadError(true);
      })
      .finally(() => {
        if (isMounted) setIsHydrated(true);
      });

    return () => {
      isMounted = false;
    };
  }, [applySettings]);

  useEffect(() => {
    const syncSystemColorScheme = () => {
      setSystemColorScheme(Appearance.getColorScheme() ?? 'light');
    };

    syncSystemColorScheme();
    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      setSystemColorScheme(colorScheme ?? 'light');
    });

    return () => subscription.remove();
  }, []);

  const effectiveColorScheme: 'light' | 'dark' = useMemo(() => {
    return settings.colorScheme === 'system' ? systemColorScheme : settings.colorScheme;
  }, [settings.colorScheme, systemColorScheme]);

  const effectiveLanguage: 'en' | 'pt-BR' = useMemo(() => {
    return settings.language === 'system' ? getSystemLanguage() : settings.language;
  }, [settings.language]);

  useEffect(() => {
    setColorScheme(effectiveColorScheme);
  }, [effectiveColorScheme, setColorScheme]);

  const updateColorScheme = useCallback(
    async (colorScheme: ColorScheme) => {
      if (!isHydrated) return;
      const newSettings = await updateSetting(settingsRef.current, 'colorScheme', colorScheme);
      applySettings(newSettings);
    },
    [isHydrated, applySettings],
  );

  const updateLanguage = useCallback(
    async (language: Language) => {
      if (!isHydrated) return;
      const newSettings = await updateSetting(settingsRef.current, 'language', language);
      applySettings(newSettings);
    },
    [isHydrated, applySettings],
  );

  const updateWeekStartsOn = useCallback(
    async (weekStartsOn: WeekStart) => {
      if (!isHydrated) return;
      const newSettings = await updateSetting(settingsRef.current, 'weekStartsOn', weekStartsOn);
      applySettings(newSettings);
    },
    [isHydrated, applySettings],
  );

  const value = useMemo(
    () => ({
      settings,
      isHydrated,
      hasLoadError,
      updateColorScheme,
      updateLanguage,
      updateWeekStartsOn,
      effectiveColorScheme,
      effectiveLanguage,
    }),
    [
      settings,
      isHydrated,
      hasLoadError,
      updateColorScheme,
      updateLanguage,
      updateWeekStartsOn,
      effectiveColorScheme,
      effectiveLanguage,
    ],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}
