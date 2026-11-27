import { Alert } from 'react-native';

import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import { orderQueries } from '@/features/orders/api/orderQueries';
import { OrderStatus } from '@/features/orders/api/orderSchemas';
import { useCancelOrder } from '@/features/orders/api/useCancelOrder';
import { OrderStatusBadge } from '@/features/orders/components/OrderStatusBadge';
import { getOrderTotalCents } from '@/features/orders/utils/getOrderTotalCents';
import { isFeatureEnabled } from '@/shared/config/featureFlags';
import { formatDate } from '@/shared/lib/formatDate';
import { formatMoney } from '@/shared/lib/formatMoney';
import { Box, Button, Divider, ErrorState, LoadingState, Screen, Stack, Text } from '@/shared/ui';

import type { OrderId } from '@/features/orders/api/orderSchemas';

export type OrderDetailsScreenProps = {
  orderId: OrderId;
};

// Receives the route param as a prop (STR-16): no navigation library knowledge here.
export function OrderDetailsScreen({ orderId }: OrderDetailsScreenProps) {
  const { t, i18n } = useTranslation(['orders', 'common']);
  const {
    data: order,
    isPending,
    isError,
    error,
    refetch,
  } = useQuery(orderQueries.detail(orderId));
  const { mutate: cancelOrder, isPending: isCancelling } = useCancelOrder();

  function confirmCancel() {
    Alert.alert(t('cancel_confirm.title'), t('cancel_confirm.body'), [
      { text: t('common:keep'), style: 'cancel' },
      { text: t('cancel'), style: 'destructive', onPress: submitCancel },
    ]);
  }

  function submitCancel() {
    cancelOrder(orderId, { onError: () => Alert.alert(t('cancel_failed')) });
  }

  if (isPending) return <LoadingState />;
  if (isError) return <ErrorState error={error} onRetry={refetch} />;

  const canCancel = order.status === OrderStatus.pending && isFeatureEnabled('orderCancellation');

  return (
    <Screen isScrollable>
      <Stack gap="xs">
        <Stack direction="row" justify="between" align="center" gap="md">
          <Text variant="display">{order.number}</Text>
          <OrderStatusBadge status={order.status} />
        </Stack>
        <Text tone="muted">
          {order.customerName} ·{' '}
          {t('placed_on', { date: formatDate(order.createdAt, i18n.language) })}
        </Text>
      </Stack>

      <Box bg="surface" radius="lg" hasBorder>
        <Stack paddingX="lg" paddingY="md">
          <Text variant="label" tone="muted">
            {t('items')}
          </Text>
        </Stack>
        <Divider />
        {order.items.map((item) => (
          <Stack
            key={item.productId}
            direction="row"
            justify="between"
            gap="md"
            paddingX="lg"
            paddingY="md"
          >
            <Stack isFlex gap="xxs">
              <Text>{item.name}</Text>
              <Text variant="caption" tone="muted">
                {item.quantity} × {formatMoney(item.unitPriceCents, order.currency, i18n.language)}
              </Text>
            </Stack>
            <Text>
              {formatMoney(item.quantity * item.unitPriceCents, order.currency, i18n.language)}
            </Text>
          </Stack>
        ))}
        <Divider />
        <Stack direction="row" justify="between" paddingX="lg" paddingY="md">
          <Text variant="label">{t('total')}</Text>
          <Text variant="label">
            {formatMoney(getOrderTotalCents(order), order.currency, i18n.language)}
          </Text>
        </Stack>
      </Box>

      {canCancel ? (
        <Button
          label={t('cancel')}
          variant="soft"
          tone="danger"
          leadingIcon="x-circle"
          isFullWidth
          isLoading={isCancelling}
          onPress={confirmCancel}
        />
      ) : null}
    </Screen>
  );
}
