import { Pressable } from 'react-native';

import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native-unistyles';

import { getOrderTotalCents } from '@/features/orders/utils/getOrderTotalCents';
import { formatDate } from '@/shared/lib/formatDate';
import { formatMoney } from '@/shared/lib/formatMoney';
import { Stack, Text } from '@/shared/ui';

import { OrderStatusBadge } from './OrderStatusBadge';

import type { OrderItemProps } from './orderItemProps';

// The current item. Kept until order-item-v2 ships, then deleted with the seam (RS-6).
export function LegacyOrderItem({ order }: OrderItemProps) {
  const router = useRouter();
  const { t, i18n } = useTranslation('orders');
  const itemCount = order.items.reduce((count, item) => count + item.quantity, 0);

  function openOrder() {
    router.push(`/orders/${order.id}`);
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={t('open_hint')}
      style={({ pressed }) => [styles.row, pressed ? styles.pressed : undefined]}
      onPress={openOrder}
    >
      <Stack direction="row" justify="between" align="start" gap="md">
        <Stack gap="xxs" isFlex>
          <Text variant="label">{order.number}</Text>
          <Text tone="muted" numberOfLines={1}>
            {order.customerName}
          </Text>
          <Text variant="caption" tone="muted">
            {t('placed_on', { date: formatDate(order.createdAt, i18n.language) })} ·{' '}
            {t('item_count', { count: itemCount })}
          </Text>
        </Stack>
        <Stack gap="xs" align="end">
          <Text variant="label">
            {formatMoney(getOrderTotalCents(order), order.currency, i18n.language)}
          </Text>
          <OrderStatusBadge status={order.status} />
        </Stack>
      </Stack>
    </Pressable>
  );
}

const styles = StyleSheet.create((theme) => ({
  row: {
    paddingHorizontal: theme.space.lg,
    paddingVertical: theme.space.md,
    backgroundColor: theme.colors.surface,
  },
  pressed: {
    backgroundColor: theme.colors.surfaceMuted,
  },
}));
