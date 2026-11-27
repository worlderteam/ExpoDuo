import { env } from './env';

import type { AppVariant } from './env';

type FlagDefinition = {
  description: string;
  owner: string;
  removeBy: string; // app version after which the flag and its dead branch must be gone (FF-3)
  defaults: Record<AppVariant, boolean>;
};

// Runtime feature flags: for code that is already in the release bundle (kill switches, gradual
// rollouts). Unfinished work uses release switches instead (release-switches.json), which keep
// the code out of the bundle entirely (handbook section 23.5).
// Every flag is declared here (FF-1). Flags never guard security, payments or permissions (FF-2).
export const featureFlags = {
  orderCancellation: {
    description: 'Lets customers cancel a pending order',
    owner: '@mobile',
    removeBy: '2.0.0',
    defaults: { development: true, qa: true, uat: true, production: true },
  },
} satisfies Record<string, FlagDefinition>;

export type FeatureFlag = keyof typeof featureFlags;

// Resolution: remote config (add yours here) → channel default.
export function isFeatureEnabled(flag: FeatureFlag): boolean {
  return featureFlags[flag].defaults[env.variant];
}
