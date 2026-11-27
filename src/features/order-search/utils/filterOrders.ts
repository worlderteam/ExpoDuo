// Generic over the shape it needs, so this feature does not depend on the orders feature.
export type SearchableOrder = {
  number: string;
  customerName: string;
};

export function filterOrders<Order extends SearchableOrder>(
  orders: Order[],
  query: string,
): Order[] {
  const text = query.trim().toLowerCase();
  if (!text) return orders;
  return orders.filter(
    (order) =>
      order.number.toLowerCase().includes(text) || order.customerName.toLowerCase().includes(text),
  );
}
