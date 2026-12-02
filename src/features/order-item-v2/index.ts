import { OrderItemV2 } from './components/OrderItemV2';

import type { OrderItemProps } from '@/features/orders';
import type { ComponentType } from 'react';

// Feature switch "order-item-v2" (features.json): the new implementation behind the OrderItem seam
// in the orders feature. In a channel where it is off, this file is replaced by src/features/_disabled.ts.
const api: { OrderItem: ComponentType<OrderItemProps> } = { OrderItem: OrderItemV2 };

export const release: typeof api | null = api;
