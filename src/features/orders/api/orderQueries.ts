import { queryOptions } from '@tanstack/react-query';

import { getOrder, getOrders } from './orderApi';

import type { OrderFilters, OrderId } from './orderSchemas';

// Query factory (RQ-1): key-only entries for invalidation, queryOptions entries for reading.
export const orderQueries = {
  all: () => ['orders'] as const,
  lists: () => [...orderQueries.all(), 'list'] as const,
  list: (filters: OrderFilters) =>
    queryOptions({
      queryKey: [...orderQueries.lists(), filters] as const,
      queryFn: () => getOrders(filters),
    }),
  details: () => [...orderQueries.all(), 'detail'] as const,
  detail: (orderId: OrderId) =>
    queryOptions({
      queryKey: [...orderQueries.details(), orderId] as const,
      queryFn: () => getOrder(orderId),
      staleTime: 30_000,
    }),
};
