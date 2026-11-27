import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useTranslation } from 'react-i18next';
import { useUnistyles } from 'react-native-unistyles';

import { AppProviders } from '@/bootstrap/AppProviders';
import { bootstrap } from '@/bootstrap/bootstrap';
import { useSessionStatus } from '@/features/auth';
import { Button, LoadingState, Screen } from '@/shared/ui';

export { RouteErrorBoundary as ErrorBoundary } from '@/shared/ui';

bootstrap();

export default function RootLayout() {
  return (
    <AppProviders>
      <RootNavigator />
    </AppProviders>
  );
}

function RootNavigator() {
  // The one allowed useUnistyles() (STY-6 exception): navigator options take plain values.
  const { theme, rt } = useUnistyles();
  const { t } = useTranslation(['orders', 'settings', 'auth']);
  const status = useSessionStatus();

  if (status === 'checking') {
    return (
      <Screen hasHeader={false}>
        <LoadingState />
      </Screen>
    );
  }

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
        <Stack.Protected guard={status === 'signedIn'}>
          <Stack.Screen
            name="index"
            options={{ title: t('orders:title'), headerRight: SettingsButton }}
          />
          <Stack.Screen name="orders/[orderId]" options={{ title: t('orders:details_title') }} />
          <Stack.Screen name="settings" options={{ title: t('settings:title') }} />
        </Stack.Protected>
        <Stack.Protected guard={status === 'signedOut'}>
          <Stack.Screen name="sign-in" options={{ title: t('auth:title'), headerShown: false }} />
        </Stack.Protected>
      </Stack>
    </>
  );
}

function SettingsButton() {
  const router = useRouter();
  const { t } = useTranslation();

  function openSettings() {
    router.push('/settings');
  }

  return (
    <Button
      leadingIcon="settings"
      accessibilityLabel={t('settings')}
      variant="ghost"
      tone="neutral"
      size="sm"
      onPress={openSettings}
    />
  );
}
