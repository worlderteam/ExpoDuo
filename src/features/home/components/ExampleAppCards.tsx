import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { env } from '@/shared/config/env';
import { Box, Button, Stack, Text } from '@/shared/ui';

// Demo: points to the example app (removed by `npm run reset-project`).
export function ExampleAppCards() {
  const { t } = useTranslation('home');
  const router = useRouter();

  function openOrders() {
    router.push('/orders');
  }

  return (
    <>
      <Box bg="surface" radius="lg" padding="lg" hasBorder>
        <Stack gap="md">
          <Stack gap="xxs">
            <Text variant="title">{t('demo.title')}</Text>
            <Text tone="muted">{t('demo.body')}</Text>
          </Stack>
          <Button label={t('demo.open_orders')} trailingIcon="arrow-right" onPress={openOrders} />
        </Stack>
      </Box>
      <Box bg="surface" radius="lg" padding="lg" hasBorder>
        <Stack gap="xs">
          <Text variant="title">{t('demo.deep_link_title')}</Text>
          <Text tone="muted">{t('demo.deep_link_body')}</Text>
          <Text variant="label" selectable>
            npm run open-link -- /orders/ord_1042
          </Text>
          <Text variant="caption" tone="muted" selectable>
            {`${env.scheme}://orders/ord_1042`}
          </Text>
        </Stack>
      </Box>
    </>
  );
}
