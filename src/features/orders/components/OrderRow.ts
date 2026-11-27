import { release as orderRowV2 } from '@/features/order-row-v2';

import { LegacyOrderRow } from './LegacyOrderRow';

export type { OrderRowProps } from './orderRowProps';

// Branch by abstraction (handbook section 23.6): the seam. Callers render <OrderRow />, and the
// release switch "order-row-v2" decides which implementation they get.
export const OrderRow = orderRowV2?.OrderRow ?? LegacyOrderRow;
