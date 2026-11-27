# Worlder React Native Boilerplate

The starting point for every new Worlder React Native app. It follows the Worlder React Native handbook (v1.9) and comes with the setup that usually takes weeks: authentication, channels, theming, translations, forms, data fetching and quality gates. A small example app (sign-in, orders, settings) shows each pattern working together.

| Area | What is set up | Where |
| --- | --- | --- |
| Framework | Expo SDK 58, React Native 0.88, React 19.3, TypeScript 6 (strict) | `package.json` |
| Native code | Continuous Native Generation: `ios/` and `android/` are generated, native changes go in config plugins | `app.config.ts`, `plugins/` |
| Channels | development / QA / UAT / production from `APP_VARIANT`, same bundle ID, channel launcher name | `app.config.ts`, `eas.json` |
| Structure | app → bootstrap → features → entities → shared, enforced by ESLint | `src/` |
| Routing | Expo Router with protected routes (signed in / signed out) | `src/app/` |
| Auth | Sign-in form, refresh token in Keychain/Keystore, single-flight token refresh, one session-end handler | `src/features/auth`, `src/shared/api` |
| Data | TanStack Query 5, zod-validated fetchers, query factories, `Response` / `Request` types | `src/features/*/api` |
| State | Zustand 5 with MMKV persistence (theme and language) | `src/shared/theme`, `src/shared/i18n` |
| Styling | Unistyles 3: light/dark themes, tokens, variants, tablet breakpoints, UI kit | `src/shared/theme`, `src/shared/ui` |
| Forms | react-hook-form + zod, `FormTextInput` with translated errors | `src/shared/ui/FormTextInput.tsx` |
| Translations | i18next with typed keys, English and Indonesian, live language switch | `src/shared/i18n` |
| Errors | `ApiError`, error boundary per route, logger ready for Sentry | `src/shared/api`, `src/shared/lib` |
| Config | Per-channel public config validated with zod, runtime feature-flag registry | `src/shared/config` |
| Trunk-based development | Release switches that keep unfinished features out of the release bundle, branch by abstraction, a release bundle check | `release-switches.json`, `metro.config.js` |
| Quality | ESLint with the handbook rules, Prettier, Jest + Testing Library, GitHub Actions with `npm audit` | `eslint.config.js`, `.github/` |
| Mock API | Runs without a backend in development | `src/mocks` |

## Start a new project

1. Create the repository from this boilerplate (GitHub "Use this template", or copy it and run `git init`).
2. Install: `npm install`
3. Give the app its identity:

   ```bash
   npm run rename -- --name "Acme Chat" --slug acme-chat --scheme acmechat --bundle-id com.acme.chat
   ```

4. Set each channel's API URL and deep link host in `VARIANTS` in `app.config.ts` (public values only).
5. Replace the icons in `assets/` and the palette in `src/shared/theme/themes.ts`.
6. Build and run the development app (see below).
7. When your first real feature exists, delete `src/features/orders`, its routes in `src/app`, and its mock data.

## Run the app

Unistyles, MMKV and Nitro Modules are native code, so the app runs in a **development build**, not Expo Go.

```bash
npm run ios          # or: npm run android  (builds the app once, then starts Metro)
npm start            # afterwards: just start Metro for the installed development build
npm run web          # quick preview in the browser
```

In development there is no API URL, so requests go to the mock API in `src/mocks`. Sign in with any email and the password `password`. Access tokens expire after 2 minutes, so the token refresh runs during normal use.

To use a real backend locally: `EXPO_PUBLIC_API_URL=https://dev-api.example.com npm start`.

## Channels

| Channel | `APP_VARIANT` | Launcher name | API | Build |
| --- | --- | --- | --- | --- |
| Development | `development` | Worlder App Dev | Mock API | `npm run ios` / `eas build --profile development` (preview: `npm run start:preview`) |
| QA | `qa` | Worlder App QA | QA API | `eas build --profile qa` (preview mode: unshipped features included) |
| UAT | `uat` | Worlder App UAT | UAT API | `eas build --profile uat` |
| Production | `production` | Worlder App | Production API | `eas build --profile production` |

All channels share one bundle ID, as in the Mobile Release Strategy, so one device holds one channel at a time. Run another channel locally with `APP_VARIANT=qa npx expo run:android`. With fastlane instead of EAS, generate the native projects for a channel with `APP_VARIANT=uat npm run prebuild` and run your existing lanes.

## Trunk-based development: release switches

Everyone merges to `main` daily. Unfinished work is merged too, behind a **release switch**, so `main` can be released at any time (handbook section 23.5).

```json
// release-switches.json
{
  "order-search": { "ship": false, "owner": "@mobile", "removeBy": "1.2.0" },
  "order-row-v2": { "ship": false, "owner": "@mobile", "removeBy": "1.2.0" }
}
```

- **Release mode** (default, UAT and production builds): Metro replaces `src/features/<name>/index.ts` of every unshipped feature with `src/features/_disabled.ts`, so that code is **not in the bundle at all**. `npm run check:release` proves it from the source maps.
- **Preview mode** (`npm run start:preview`, QA builds): everything is in, so the team can test unfinished work.

| Case | How | Example |
| --- | --- | --- |
| New feature | A feature folder whose `index.ts` exports only `release` (`Api \| null`); callers check for `null` | `src/features/order-search` |
| Replacing a live feature | Branch by abstraction: first a seam (refactor, no visible change), then the new version behind a switch | `OrderRow` seam in `src/features/orders/components/OrderRow.ts` → `src/features/order-row-v2` |
| Bug fix | Fix on `main`, then cherry-pick onto the release branch | — |
| Everything else | Refactors and invisible changes merge directly | — |

**Shipping** is a one-line change: `"ship": true`. Within two releases, delete the switch entry, the old implementation and the seam (`removeBy`). Restart Metro with `--clear` after changing `release-switches.json` or the mode.

## Native changes: config plugins, never `ios/` or `android/`

`ios/` and `android/` are generated by `npx expo prebuild` and are not committed. Every native change lives in code that survives regeneration:

1. **An `app.config.ts` option** first (permissions, intent filters, `allowBackup`, associated domains).
2. **A config plugin** in `plugins/` when no option exists. `plugins/with-security-defaults.js` is the model: it sets `usesCleartextTraffic="false"` in the release Android manifest (handbook SEC-1) while debug builds keep working with Metro.
3. Run `npm run prebuild` (it regenerates the native projects from scratch) and rebuild.

To add a native library: check the library policy (handbook section 22), run `npx expo install <package>`, add its config plugin to `app.config.ts` if it has one, then `npm run prebuild`.

## Project structure

```text
app.config.ts              channels, identity, plugins (reads app.identity.json)
release-switches.json      which unfinished features ship (read by Metro, Jest, the release check)
eslint-rules/              local lint rules (props order, CMP-11)
plugins/                   config plugins: the only place for native changes
scripts/rename-app.js      gives a new project its identity
src/
  app/                     routes only (Expo Router): thin files that render feature screens
  bootstrap/               one-time wiring: i18n, mock API, session end, providers
  features/
    auth/                  sign-in form, session status
    orders/                example feature: list, details, cancel; OrderRow seam
    order-search/          example release-switched feature (unshipped)
    order-row-v2/          example branch-by-abstraction replacement (unshipped)
    settings/              theme, language, sign-out
  entities/
    user/                  the signed-in user, used by several features
  shared/
    api/                   HTTP client, token refresh, ApiError, zod helpers, query client
    config/                channel config (zod-validated), feature flags
    i18n/                  typed i18next, en + id translations, language setting
    lib/                   logger, date and money formatting
    storage/               MMKV and the Zustand adapter
    theme/                 tokens, light/dark themes, theme setting, Unistyles config
    ui/                    UI kit: Stack, Box, Text, Button, Icon, FormTextInput...
  mocks/                   development mock API
```

ESLint enforces the direction: a layer never imports a layer above it, and code reaches a feature or entity only through its `index.ts`. Import `@/features/...` from `src/shared` and lint fails, naming the rule.

## Recipes

- **New screen:** add the screen in `src/features/<name>/screens/`, export it from the feature's `index.ts`, add a thin route file in `src/app/`, and register its title in `src/app/_layout.tsx` (inside the signed-in `Stack.Protected` if it needs a session).
- **New endpoint:** zod schema (`response…Schema`) → fetcher with `parseResponse` → entry in the feature's query factory → `useQuery(featureQueries.x())`. Writes get one mutation hook that updates the cache. Copy `src/features/orders/api`.
- **New form:** a `request…Schema` with validation keys as messages, `useForm` with `zodResolver`, `FormTextInput` fields, and submit from a named function. Copy `src/features/auth/screens/SignInScreen.tsx`.
- **New text:** add the key to the same file in both `locales/en` and `locales/id`. A test fails if one language is missing a key.
- **New feature flag:** declare it in `src/shared/config/featureFlags.ts` with an owner and a `removeBy` version, then use `isFeatureEnabled('flagName')`.
- **Data used by several features:** move it to `src/entities/<noun>/` (handbook section 3.4). Copy `src/entities/user`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run check` | Type-check, lint with zero warnings, tests in release and preview mode. Run before every pull request. |
| `npm run start:preview` | Start Metro with unshipped features included |
| `npm run check:release` | Build the production bundle and fail if unshipped feature code is in it |
| `npm run prebuild` | Regenerate `ios/` and `android/` from `app.config.ts` and the plugins |
| `npm run rename -- …` | Set the app name, slug, scheme and bundle ID |
| `npm run typecheck` / `lint` / `test` / `format` | One check at a time |

## What has been verified

`npm run check` passes: type-check, lint (layer boundaries tested with deliberate violations) and 32 tests in both release and preview mode, covering token refresh, sign-in, translations, order parsing, the release switches and the props-order lint rule. `npm run check:release` passes, and fails as expected when unshipped code is imported on purpose. Metro builds the Android and web bundles with React Compiler and Unistyles applied. An Android prebuild was generated and checked for the plugin's output. On web, the whole flow was walked through in a browser (screenshots in `docs/screenshots/`). The app has not yet been run on a physical device or simulator: do that once with `npm run ios` / `npm run android`.

## Notes

- **Web is a preview target.** The refresh token is kept in memory there (no secure store on web), and `Alert` dialogs do not show.
- **Rotation is allowed** (`orientation: 'default'`). Width breakpoints (`xs`, `sm`, `md`, `lg`) and `rt.isLandscape` handle tablets and landscape.
- **Dependency versions** are pinned and were at least two weeks old when added, except where Expo SDK 58 sets the version. `@hookform/resolvers` stays on 5.9 because 6.0.0 fails to install.
