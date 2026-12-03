import { DuoProvider } from '@worlder/duo';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useTranslation } from 'react-i18next';
import { useUnistyles } from 'react-native-unistyles';

import { AppProviders } from '@/bootstrap/AppProviders';
import { bootstrap } from '@/bootstrap/bootstrap';

export { RouteErrorBoundary as ErrorBoundary } from '@/shared/ui';

bootstrap();

export default function RootLayout() {
  return (
    <AppProviders>
      <DuoProvider>
        <RootNavigator />
      </DuoProvider>
    </AppProviders>
  );
}

function RootNavigator() {
  // The one allowed useUnistyles() (STY-6 exception): navigator options take plain values.
  const { theme, rt } = useUnistyles();
  const { t } = useTranslation([
    'common',
    'inboxCompose',
    // @new-feature:layout-namespaces
  ]);

  return (
    <>
      <StatusBar style={rt.themeName === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: theme.colors.surface },
          headerTintColor: theme.colors.text,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="inboxCompose"
          options={{ title: t('inboxCompose:title'), presentation: 'fullScreenModal' }}
        />
        {/* @new-feature:layout-screens */}
      </Stack>
    </>
  );
}
