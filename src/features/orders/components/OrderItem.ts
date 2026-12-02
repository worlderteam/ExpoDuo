import { release as orderItemV2 } from '@/features/order-item-v2';

import { LegacyOrderItem } from './LegacyOrderItem';

export type { OrderItemProps } from './orderItemProps';

// Branch by abstraction (handbook section 23.6): the seam. Callers render <OrderItem />, and the
// feature switch "order-item-v2" (features.json) decides which implementation they get.
export const OrderItem = orderItemV2?.OrderItem ?? LegacyOrderItem;
