import type { ResponseOrder } from '@/features/orders/api/orderSchemas';

// The contract both items implement: the seam's callers depend on this, never on one implementation.
// A list item receives only the data it shows (PERF-4).
export type OrderItemProps = {
  order: ResponseOrder;
};
