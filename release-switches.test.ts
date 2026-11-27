import { release as orderRowV2 } from '@/features/order-row-v2';
import { LegacyOrderRow } from '@/features/orders/components/LegacyOrderRow';
import { OrderRow } from '@/features/orders/components/OrderRow';

import switches from './release-switches.json';

// Runs in both modes: `npm test` (release) and `npm run test:preview` (RS-4).
const isPreview = process.env.FEATURES_PREVIEW === 'true';
const entries = Object.entries(switches as Record<string, { ship: boolean }>);

test('a switched feature is in the build only when shipped or in preview', () => {
  for (const [name, { ship }] of entries) {
    // Resolved through jest.config.js, exactly as Metro resolves it for the app bundle.
    const feature = jest.requireActual<{ release: unknown }>(`@/features/${name}`);
    expect({ name, isInBuild: feature.release !== null }).toEqual({
      name,
      isInBuild: ship || isPreview,
    });
  }
});

// #region demo
test('the OrderRow seam uses the legacy row until order-row-v2 ships', () => {
  const isShipped = switches['order-row-v2'].ship || isPreview;
  expect(orderRowV2 !== null).toBe(isShipped);
  expect(OrderRow === LegacyOrderRow).toBe(!isShipped);
});
// #endregion demo
