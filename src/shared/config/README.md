# src/shared/config/

Configuration that code reads at runtime.

## `env.ts`

Public, per-channel values. They come from `.env.<channel>` (or EAS environment variables), are validated in `app.config.ts`, travel inside the app as `extra`, and are validated again here.

```ts
import { env } from '@/shared/config/env';

env.variant; // 'development' | 'qa' | 'uat' | 'production'
env.apiUrl; // '' in development = mock API
env.usesMockApi; // true when apiUrl is ''
env.linkHost; // universal link / App Link host, or ''
env.scheme; // custom URL scheme from app.identity.json
env.appVersion;
env.isProduction;
```

Never read `process.env` in `src/`. Everything here ships inside the app, so never put secrets in it.

To add a value: add the key to `.env.example`, to `channelSchema` and `extra` in `app.config.ts`, and to `extraSchema` here.

## `featureFlags.ts`

Runtime switches for code that is **already in the release bundle**: kill switches and gradual rollouts. Each flag has a description, owner, removal version and a default per channel. Read one with `isFeatureEnabled('flagName')`.

Not the same as feature switches (`features.json` in the project root), which keep **unfinished** code out of a channel's bundle entirely. Flags never guard security, payments or permissions.
