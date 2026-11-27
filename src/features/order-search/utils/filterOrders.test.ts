import { filterOrders } from './filterOrders';

const orders = [
  { number: '#1042', customerName: 'Sari Wulandari' },
  { number: '#1041', customerName: 'Daniel Okafor' },
];

test('matches order number or customer, ignoring case and spaces', () => {
  expect(filterOrders(orders, ' sari ')).toEqual([orders[0]]);
  expect(filterOrders(orders, '1041')).toEqual([orders[1]]);
  expect(filterOrders(orders, '   ')).toBe(orders);
});
