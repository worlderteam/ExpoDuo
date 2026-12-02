import Constants from 'expo-constants';
import { z } from 'zod';

// Public, per-channel config: .env.<channel> or EAS env → app.config.ts `extra` → here.
// Never secrets: everything in `extra` ships inside the app.
const extraSchema = z.object({
  appVariant: z.enum(['development', 'qa', 'uat', 'production']),
  apiUrl: z.union([z.url(), z.literal('')]),
  linkHost: z.string(),
  scheme: z.string().min(1),
});

// No defaults on purpose: a missing value fails at startup, not in a user's hands.
const extra = extraSchema.parse(Constants.expoConfig?.extra);

export const env = {
  variant: extra.appVariant,
  apiUrl: extra.apiUrl,
  /** True when API_URL is empty: requests go to the in-app mock API (development only). */
  usesMockApi: extra.apiUrl === '',
  /** Universal link / App Link host, or '' when the channel has none. */
  linkHost: extra.linkHost.toLowerCase(),
  /** Custom URL scheme from app.identity.json, e.g. `worlderapp`. */
  scheme: extra.scheme,
  appVersion: Constants.expoConfig?.version ?? '0.0.0',
  isProduction: extra.appVariant === 'production',
} as const;

export type AppVariant = typeof env.variant;
