import { useMutation, useQueryClient } from '@tanstack/react-query';

import { cancelOrder } from './orderApi';
import { orderQueries } from './orderQueries';

// One hook per mutation; it owns the cache updates (RQ-6).
export function useCancelOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cancelOrder,
    onSuccess: function refreshOrders(updatedOrder) {
      queryClient.setQueryData(orderQueries.detail(updatedOrder.id).queryKey, updatedOrder);
      // Returning the promise keeps isPending true until the lists are fresh.
      return queryClient.invalidateQueries({ queryKey: orderQueries.lists() });
    },
  });
}
