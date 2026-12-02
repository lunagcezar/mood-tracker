import '@/global.css';
import { ThemeProvider } from '@react-navigation/native';
import { PortalHost } from '@rn-primitives/portal';
import { QueryClientProvider } from '@tanstack/react-query';
import { Link, Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { CalendarIcon, SettingsIcon } from 'lucide-react-native';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/core/icon';
import { QUERY_CLIENT } from '@/constants/tanstack';
import { SettingsProvider, useSettings } from '@/contexts/settings';
import { useTranslation } from '@/hooks/use-translation';
import { NAV_THEME } from '@/lib/theme';

export { ErrorBoundary } from 'expo-router';

export default function RootLayout() {
  return (
    <SettingsProvider>
      <QueryClientProvider client={QUERY_CLIENT}>
        <SafeAreaProvider>
          <AppShell />
        </SafeAreaProvider>
      </QueryClientProvider>
    </SettingsProvider>
  );
}

function AppShell() {
  const { effectiveColorScheme } = useSettings();

  return (
    <ThemeProvider value={NAV_THEME[effectiveColorScheme]}>
      <StatusBar style={effectiveColorScheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerRight: () => <HeaderButtons />,
        }}
      />
      <PortalHost />
    </ThemeProvider>
  );
}

function HeaderButtons() {
  const pathname = usePathname();
  const { t } = useTranslation();

  return (
    <View className="flex-row items-center gap-4 web:mr-4">
      {pathname === '/' && (
        <>
          <Link
            href="/calendar"
            accessibilityRole="button"
            accessibilityLabel={t('accessibility.openCalendar')}
          >
            <Icon as={CalendarIcon} className="size-6 web:size-5" />
          </Link>
          <Link
            href="/settings"
            accessibilityRole="button"
            accessibilityLabel={t('accessibility.openSettings')}
          >
            <Icon as={SettingsIcon} className="size-6 web:size-5" />
          </Link>
        </>
      )}
    </View>
  );
}
