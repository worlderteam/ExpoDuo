import { OrderRowV2 } from './components/OrderRowV2';

import type { OrderRowProps } from '@/features/orders';
import type { ComponentType } from 'react';

// Release switch "order-row-v2": the new implementation behind the OrderRow seam in the
// orders feature. While it is off, this file is replaced by src/features/_disabled.ts.
const api: { OrderRow: ComponentType<OrderRowProps> } = { OrderRow: OrderRowV2 };

export const release: typeof api | null = api;
