import { release as orderItemV2 } from '@/features/order-item-v2';
import { LegacyOrderItem } from '@/features/orders/components/LegacyOrderItem';
import { OrderItem } from '@/features/orders/components/OrderItem';

import features from './features.json';

type Channel = 'development' | 'qa' | 'uat' | 'production';
type FeatureEntry = {
  description: string;
  owner: string;
  removeBy: string;
  env: Record<Channel, boolean>;
};

// Runs once per channel (RS-4): `npm test` is production, `npm run test:preview` is qa,
// FEATURES_ENV=<channel> npm test for any other. jest.config.js sets FEATURES_ENV for the workers.
const channel = (process.env.FEATURES_ENV ?? 'production') as Channel;
const entries = Object.entries(features as Record<string, FeatureEntry>);

test(`a switched feature is in the ${channel} build only when features.json turns it on`, () => {
  for (const [name, entry] of entries) {
    // Resolved through jest.config.js, exactly as Metro resolves it for the app bundle.
    const feature = jest.requireActual<{ release: unknown }>(`@/features/${name}`);
    expect({ name, isInBuild: feature.release !== null }).toEqual({
      name,
      isInBuild: entry.env[channel],
    });
  }
});

test('every entry has a description, owner, removeBy and every channel', () => {
  for (const [name, entry] of entries) {
    expect({
      name,
      hasDetails: Boolean(entry.description && entry.owner && entry.removeBy),
      channels: Object.keys(entry.env).sort(),
    }).toEqual({
      name,
      hasDetails: true,
      channels: ['development', 'production', 'qa', 'uat'],
    });
  }
});

// #region demo
test('the OrderItem seam uses the legacy item until order-item-v2 is on', () => {
  const isOn = features['order-item-v2'].env[channel];
  expect(orderItemV2 !== null).toBe(isOn);
  expect(OrderItem === LegacyOrderItem).toBe(!isOn);
});
// #endregion demo
