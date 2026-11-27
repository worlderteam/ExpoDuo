import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import { userQueries } from '@/entities/user';
import { ExampleAppCards } from '@/features/home/components/ExampleAppCards';
import { Screen, Stack, Text } from '@/shared/ui';

// The first screen after sign-in. Replace its content with your app's home.
export function HomeScreen() {
  const { t } = useTranslation('home');
  const { data: user } = useQuery(userQueries.me());
  const firstName = user?.displayName.split(' ')[0];

  return (
    <Screen isScrollable>
      <Stack gap="xs">
        <Text variant="display">
          {firstName ? t('greeting', { name: firstName }) : t('welcome')}
        </Text>
        <Text tone="muted">{t('intro')}</Text>
      </Stack>
      {/* #region demo */}
      <ExampleAppCards />
      {/* #endregion demo */}
    </Screen>
  );
}
