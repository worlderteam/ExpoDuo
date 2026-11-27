# env/

Public configuration for each release channel. One file per channel, all committed:

| File              | Channel     | Built by                                                         |
| ----------------- | ----------- | ---------------------------------------------------------------- |
| `development.env` | development | `npm start`, `npm run ios`, `npm run android`, EAS `development` |
| `qa.env`          | qa          | EAS `qa` (also includes unfinished features: preview mode)       |
| `uat.env`         | uat         | EAS `uat`                                                        |
| `production.env`  | production  | EAS `production`                                                 |

The channel is chosen by `APP_VARIANT` (set per profile in `eas.json`). Every channel uses the same bundle ID; the channel changes the app name suffix and the values below.

## Keys

| Key               | Meaning                                                                                                                       |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `APP_NAME_SUFFIX` | Added to the app name under the icon, e.g. `" Dev"`. Empty for production.                                                    |
| `API_URL`         | Backend base URL. Empty means the in-app mock API, which only development may use. Other channels need `https://`.            |
| `LINK_HOST`       | Host for universal links (iOS) and App Links (Android), e.g. `app.acme.com`. Empty: only the custom URL scheme opens the app. |

## How the values reach the app

```text
env/<channel>.env ─► app.config.ts (zod check, build fails on a bad value) ─► extra ─► env from @/shared/config/env
```

A mistake fails the build with the file and key name, and a warning is printed while a channel still uses `example.com` placeholders. Replace them before the first QA build.

## Local overrides

To point your own development build at a local backend, copy `.env.example` (project root) to `.env.local` and set `API_URL` or `LINK_HOST` there. `.env.local` is gitignored and only affects the **development** channel, so a local value can never reach a release.

## Why not `.env.production`?

Expo automatically loads `.env.<NODE_ENV>` files. A QA build runs with `NODE_ENV=production`, so it would pick up production values. Keeping the files in `env/` avoids that.

## Never put secrets here

Everything in these files ships inside the app and can be read by anyone who downloads it. API keys that must stay secret belong on your server.

## Adding a key

1. Add it to all four files.
2. Add it to `channelSchema` and to `extra` in `app.config.ts`.
3. Add it to `extraSchema` and `env` in `src/shared/config/env.ts`.
