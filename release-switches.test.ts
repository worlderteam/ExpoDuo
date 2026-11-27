import { release as orderRowV2 } from '@/features/order-row-v2';
import { release as orderSearch } from '@/features/order-search';
import { LegacyOrderRow } from '@/features/orders/components/LegacyOrderRow';
import { OrderRow } from '@/features/orders/components/OrderRow';

import switches from './release-switches.json';

// Runs in both modes: `npm test` (release) and `npm run test:preview` (RS-4).
const isPreview = process.env.FEATURES_PREVIEW === 'true';

test('a switched feature is in the build only when shipped or in preview', () => {
  expect(orderSearch !== null).toBe(switches['order-search'].ship || isPreview);
});

test('the OrderRow seam uses the legacy row until order-row-v2 ships', () => {
  const isShipped = switches['order-row-v2'].ship || isPreview;
  expect(orderRowV2 !== null).toBe(isShipped);
  expect(OrderRow === LegacyOrderRow).toBe(!isShipped);
});
