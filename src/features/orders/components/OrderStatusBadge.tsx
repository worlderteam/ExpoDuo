import { useTranslation } from 'react-i18next';

import { Badge } from '@/shared/ui';

import type { OrderStatus } from '@/features/orders/api/orderSchemas';
import type { ColorProp } from '@/shared/theme/colors';

const STATUS_COLOR: Record<OrderStatus, ColorProp> = {
  pending: 'warning',
  shipped: 'primary',
  delivered: 'success',
  cancelled: 'textMuted',
  unknown: 'textMuted',
};

export type OrderStatusBadgeProps = {
  status: OrderStatus;
};

export function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  const { t } = useTranslation('orders');
  return <Badge label={t(`status.${status}`)} color={STATUS_COLOR[status]} />;
}
