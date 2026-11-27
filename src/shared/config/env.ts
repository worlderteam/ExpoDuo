import Constants from 'expo-constants';
import { z } from 'zod';

// Public, per-channel config set in app.config.ts `extra` (never secrets: they ship in the app).
const extraSchema = z.object({
  appVariant: z.enum(['development', 'qa', 'uat', 'production']).default('development'),
  apiUrl: z.union([z.url(), z.literal('')]).default(''),
  linkHost: z.string().default('localhost'),
});

// Fails at startup, not in a user's hands, if app.config.ts is missing a value.
const extra = extraSchema.parse(Constants.expoConfig?.extra ?? {});

export const env = {
  variant: extra.appVariant,
  // EXPO_PUBLIC_API_URL can point a local build at any API; empty means the mock API.
  apiUrl: process.env.EXPO_PUBLIC_API_URL || extra.apiUrl,
  linkHost: extra.linkHost,
  appVersion: Constants.expoConfig?.version ?? '0.0.0',
  isProduction: extra.appVariant === 'production',
} as const;

export type AppVariant = typeof env.variant;
