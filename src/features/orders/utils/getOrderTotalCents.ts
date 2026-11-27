import type { ResponseOrder } from '@/features/orders/api/orderSchemas';

// Derived, never stored (SM-3).
export function getOrderTotalCents(order: ResponseOrder): number {
  return order.items.reduce((total, item) => total + item.quantity * item.unitPriceCents, 0);
}
