import { error, ok } from '@/mocks/mockHttp';

import { createOrderFixtures } from './orderFixtures';

import type { MockRequest, MockResponse } from '@/mocks/mockHttp';

// Demo: the orders example feature (removed by `npm run reset-project`).
const orders = createOrderFixtures();

export function handleOrders({ method, path, params }: MockRequest): MockResponse | undefined {
  if (method === 'GET' && path === '/orders') {
    const status = params?.status;
    const matching = status ? orders.filter((order) => order.status === status) : orders;
    return ok([...matching].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
  }

  const detail = /^\/orders\/([^/]+)$/.exec(path);
  if (method === 'GET' && detail) {
    const order = orders.find((candidate) => candidate.id === decodeURIComponent(detail[1] ?? ''));
    return order ? ok(order) : error(404, 'order_not_found');
  }

  const cancel = /^\/orders\/([^/]+)\/cancel$/.exec(path);
  if (method === 'POST' && cancel) {
    const order = orders.find((candidate) => candidate.id === decodeURIComponent(cancel[1] ?? ''));
    if (!order) return error(404, 'order_not_found');
    if (order.status !== 'pending') return error(409, 'order_not_cancellable');
    order.status = 'cancelled';
    return ok(order);
  }

  return undefined;
}
