import { Pressable } from 'react-native';

import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native-unistyles';

import { formatDate } from '@/shared/lib/formatDate';
import { formatMoney } from '@/shared/lib/formatMoney';
import { Badge, Icon, Stack, Text } from '@/shared/ui';

import type { OrderItemProps } from '@/features/orders';

const STATUS_COLOR = {
  pending: 'warning',
  shipped: 'primary',
  delivered: 'success',
  cancelled: 'textMuted',
  unknown: 'textMuted',
} as const;

// The new item: a card with the total up front. Same contract as the legacy item (OrderItemProps).
export function OrderItemV2({ order }: OrderItemProps) {
  const router = useRouter();
  const { t, i18n } = useTranslation('orders');
  const totalCents = order.items.reduce(
    (total, item) => total + item.quantity * item.unitPriceCents,
    0,
  );

  function openOrder() {
    router.push(`/orders/${order.id}`);
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={t('open_hint')}
      style={({ pressed }) => [styles.card, pressed ? styles.pressed : undefined]}
      onPress={openOrder}
    >
      <Stack direction="row" justify="between" align="center">
        <Text variant="title">{formatMoney(totalCents, order.currency, i18n.language)}</Text>
        <Badge label={t(`status.${order.status}`)} color={STATUS_COLOR[order.status]} />
      </Stack>
      <Text>{order.customerName}</Text>
      <Stack direction="row" justify="between" align="center">
        <Text variant="caption" tone="muted">
          {order.number} · {formatDate(order.createdAt, i18n.language)}
        </Text>
        <Icon name="chevron-right" size="sm" color="textMuted" />
      </Stack>
    </Pressable>
  );
}

const styles = StyleSheet.create((theme) => ({
  card: {
    gap: theme.space.xs,
    marginHorizontal: theme.space.lg,
    marginVertical: theme.space.xs,
    padding: theme.space.lg,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  pressed: {
    backgroundColor: theme.colors.surfaceMuted,
  },
}));
