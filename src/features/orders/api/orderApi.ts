import { httpClient } from '@/shared/api/httpClient';
import { parseResponse } from '@/shared/api/parseResponse';

import { responseOrderListSchema, responseOrderSchema } from './orderSchemas';

import type { OrderFilters, OrderId, ResponseOrder } from './orderSchemas';

export async function getOrders(filters: OrderFilters): Promise<ResponseOrder[]> {
  const body = await httpClient.get('/orders', { status: filters.status });
  return parseResponse(responseOrderListSchema, body);
}

export async function getOrder(orderId: OrderId): Promise<ResponseOrder> {
  const body = await httpClient.get(`/orders/${encodeURIComponent(orderId)}`);
  return parseResponse(responseOrderSchema, body);
}

export async function cancelOrder(orderId: OrderId): Promise<ResponseOrder> {
  const path = `/orders/${encodeURIComponent(orderId)}/cancel`;
  const body = await httpClient.post(path);
  return parseResponse(responseOrderSchema, body);
}
