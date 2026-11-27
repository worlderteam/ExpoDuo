import { setHttpTransport } from '@/shared/api/httpClient';

import { getOrders } from './orderApi';

const validOrder = {
  id: 'ord_1',
  number: '#1',
  status: 'pending',
  customerName: 'Test Customer',
  currency: 'USD',
  createdAt: '2026-10-20T09:12:00Z',
  items: [{ productId: 'p_1', name: 'Kettle', quantity: 2, unitPriceCents: 1500 }],
};

describe('orderApi', () => {
  it('parses orders and maps a status the app does not know to "unknown" (ZOD-4)', async () => {
    setHttpTransport(async () => ({
      status: 200,
      body: [validOrder, { ...validOrder, id: 'ord_2', status: 'refunded' }],
    }));
    const orders = await getOrders({});
    expect(orders.map((order) => order.status)).toEqual(['pending', 'unknown']);
  });

  it('rejects a response with the wrong shape', async () => {
    setHttpTransport(async () => ({ status: 200, body: [{ ...validOrder, items: 'oops' }] }));
    await expect(getOrders({})).rejects.toMatchObject({ code: 'invalid_response' });
  });
});
