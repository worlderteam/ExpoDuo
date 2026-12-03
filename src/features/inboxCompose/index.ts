import { InboxComposeScreen } from './screens/InboxComposeScreen';

// Feature switch "inboxCompose" (features.json, handbook 23.5): where its env value is false,
// Metro and Jest swap this file for src/features/_disabled.ts.
const api = { InboxComposeScreen };

export const release: typeof api | null = api;
