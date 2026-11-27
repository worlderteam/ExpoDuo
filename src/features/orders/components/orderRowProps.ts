import type { ResponseOrder } from '@/features/orders/api/orderSchemas';

// The contract both rows implement: the seam's callers depend on this, never on a row.
// A list row receives only the data it shows (PERF-4).
export type OrderRowProps = {
  order: ResponseOrder;
};
