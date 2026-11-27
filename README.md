# Worlder React Native Boilerplate

The starting point for every new Worlder React Native app. It follows the Worlder React Native handbook (v1.9) and comes with the setup that usually takes weeks: authentication, channels, theming, translations, forms, data fetching and quality gates. A small example app (sign-in, home, orders, settings, deep links) shows each pattern working together, and one command removes it when you start your own project.

| Area | What is set up | Where |
| --- | --- | --- |
| Framework | Expo SDK 58, React Native 0.88, React 19.3, TypeScript 6 (strict) | `package.json` |
| Native code | Continuous Native Generation: `ios/` and `android/` are generated, native changes go in config plugins | `app.config.ts`, `plugins/` |
| Channels | development / QA / UAT / production from `APP_VARIANT`, same bundle ID, channel launcher name, per-channel config validated at build time | `env/`, `app.config.ts`, `eas.json` |
| Structure | app → bootstrap → features → entities → shared, enforced by ESLint | `src/` |
| Routing | Expo Router with protected routes (signed in / signed out) | `src/app/` |
| Deep links | Custom scheme, universal links and App Links, an allowlist, links that wait for sign-in | `src/app/+native-intent.tsx`, `src/bootstrap/deepLinks.ts` |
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
| Mock API | Runs without a backend in development, one handler file per feature | `src/mocks` |
| Generators | Rename the app, remove the example, scaffold a feature in the standard | `scripts/` |

## Start a new project

```bash
# GitHub: "Use this template" → new repo, then:
npm install
npm run rename -- --name "Acme Chat" --slug acme-chat --scheme acmechat --bundle-id com.acme.chat
npm run reset-project          # drop the demo, keep the shell
npm run new:feature chat       # first real feature, already in the standard
```

Then:

1. Set each channel's `API_URL` and `LINK_HOST` in `env/<channel>.env` (see [Channels and config](#channels-and-config)).
2. Replace the icons in `assets/` and the palette in `src/shared/theme/themes.ts`.
3. Run `eas init` to link the project to EAS (it adds the project ID).
4. Build and run the development app (see below).

What each step does:

- **`rename`** writes `app.identity.json` (name, slug, URL scheme, bundle ID) and the package name. Deep links switch to the new scheme.
- **`reset-project`** deletes the orders example (features, routes, mock data, translations, release switches), uninstalls the libraries only the example uses (`@shopify/flash-list`), and keeps the shell: sign-in, home, settings, deep links, theming, translations, the API client and every quality gate. It asks first, plans every change before touching a file, then deletes itself. Skip it if you want to keep the example around while you learn.
- **`new:feature <name>`** creates `src/features/<name>` with a zod schema, fetcher, query factory, screen and screen test, English and Indonesian translations, a mock API handler and a signed-in route at `/<name>`. New features start behind a release switch (unfinished work merges to `main` switched off); add `-- --shipped` to skip the switch.

## Run the app

Unistyles, MMKV and Nitro Modules are native code, so the app runs in a **development build**, not Expo Go.

```bash
npm run ios          # or: npm run android  (builds the app once, then starts Metro)
npm start            # afterwards: just start Metro for the installed development build
npm run web          # quick preview in the browser
```

In development `API_URL` is empty, so requests go to the mock API in `src/mocks`. Sign in with any email and the password `password`. Access tokens expire after 2 minutes, so the token refresh runs during normal use.

To use a real backend locally, copy `.env.example` to `.env.local` and set `API_URL` (restart Metro afterwards).

## Channels and config

| Channel | `APP_VARIANT` | Launcher name | Config | Build |
| --- | --- | --- | --- | --- |
| Development | `development` | Worlder App Dev | `env/development.env` (mock API) | `npm run ios` / `eas build --profile development` (preview: `npm run start:preview`) |
| QA | `qa` | Worlder App QA | `env/qa.env` | `eas build --profile qa` (preview mode: unshipped features included) |
| UAT | `uat` | Worlder App UAT | `env/uat.env` | `eas build --profile uat` |
| Production | `production` | Worlder App | `env/production.env` | `eas build --profile production` |

Each channel's public config lives in one committed file:

```bash
# env/qa.env
APP_NAME_SUFFIX=" QA"
API_URL=https://qa-api.example.com     # empty = mock API (development only)
LINK_HOST=qa.example.com               # universal links / App Links; empty = scheme links only
```

- `app.config.ts` reads the file for `APP_VARIANT`, validates it with zod and passes it to the app through `extra`. A bad value fails the build with the file and key named; QA, UAT and production must use `https://`. `src/shared/config/env.ts` validates it again at startup.
- **Everything in `env/` ships inside the app.** Never put a secret there, or in an `EXPO_PUBLIC_*` variable. Secrets belong on your server; build-time secrets go in EAS environment variables.
- **Local overrides** go in `.env.local` (gitignored, see `.env.example`) and apply to the development channel only, so a local URL can never end up in a release build.
- The files are in `env/`, not named `.env.production`, on purpose: Expo loads `.env.<NODE_ENV>` by itself, which would mix production values into a QA build.
- While a channel still uses `example.com`, `app.config.ts` prints a warning.

All channels share one bundle ID, as in the Mobile Release Strategy, so one device holds one channel at a time. Run another channel locally with `APP_VARIANT=qa npx expo run:android`. With fastlane instead of EAS, generate the native projects for a channel with `APP_VARIANT=uat npm run prebuild` and run your existing lanes.

## Deep links

`worlderapp://orders/ord_1042` (and, once `LINK_HOST` is set, `https://<LINK_HOST>/orders/ord_1042`) opens the order. Every incoming link passes through `src/app/+native-intent.tsx`: it is parsed, checked against an allowlist (`LINK_ROUTES` in `src/bootstrap/deepLinks.ts`), and if it needs a session while nobody is signed in, it waits and opens right after sign-in.

```bash
npm run open-link -- /orders/ord_1042     # opens it in the booted iOS simulator or Android emulator
```

[docs/deep-links.md](docs/deep-links.md) covers making a screen linkable and hosting the files universal links and App Links need.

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
app.config.ts              channels, identity, plugins (reads app.identity.json and env/)
app.identity.json          name, slug, URL scheme, bundle ID (`npm run rename` writes it)
env/                       public config per channel: development, qa, uat, production
release-switches.json      which unfinished features ship (read by Metro, Jest, the release check)
eslint-rules/              local lint rules (props order, CMP-11)
plugins/                   config plugins: the only place for native changes
scripts/                   rename, reset-project, new:feature, open-link, release bundle check
docs/                      deep links
src/
  app/                     routes only (Expo Router): thin files that render feature screens
    +native-intent.tsx     every incoming link passes through here
  bootstrap/               one-time wiring: i18n, mock API, session end, providers, deep links
  features/
    auth/                  sign-in form, session status
    home/                  first screen after sign-in
    settings/              theme, language, sign-out
    orders/                example feature: list, details, cancel; OrderRow seam        (demo)
    order-search/          example release-switched feature (unshipped)                 (demo)
    order-row-v2/          example branch-by-abstraction replacement (unshipped)        (demo)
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
  mocks/                   development mock API: one handler file per feature
```

Every folder has a `README.md` that explains what goes in it, with its files, rules and how to add to it. Start with [`src/README.md`](src/README.md).

Demo code is marked: whole demo folders are listed in `scripts/reset-project.js` (`DEMO_PATHS`, and demo-only libraries in `DEMO_DEPENDENCIES`), and demo lines inside shell files sit between `#region demo` and `#endregion demo` comments. Lines marked `@new-feature:` are where `npm run new:feature` wires a feature in; keep them.

ESLint enforces the direction: a layer never imports a layer above it, and code reaches a feature or entity only through its `index.ts`. Import `@/features/...` from `src/shared` and lint fails, naming the rule.

## Recipes

- **New feature:** `npm run new:feature <name>`, then replace the sample schema with your API's. Copy `src/features/orders` for anything the generator does not cover (mutations, details screens).
- **New screen:** add the screen in `src/features/<name>/screens/`, export it from the feature's `index.ts`, add a thin route file in `src/app/`, and register its title in `src/app/_layout.tsx` (inside the signed-in `Stack.Protected` if it needs a session).
- **New endpoint:** zod schema (`response…Schema`) → fetcher with `parseResponse` → entry in the feature's query factory → `useQuery(featureQueries.x())`. Writes get one mutation hook that updates the cache. Copy `src/features/orders/api`.
- **New form:** a `request…Schema` with validation keys as messages, `useForm` with `zodResolver`, `FormTextInput` fields, and submit from a named function. Copy `src/features/auth/screens/SignInScreen.tsx`.
- **New text:** add the key to the same file in both `locales/en` and `locales/id`. A test fails if one language is missing a key.
- **New deep link:** add the path to `LINK_ROUTES` in `src/bootstrap/deepLinks.ts` and validate its params in the route file. See [docs/deep-links.md](docs/deep-links.md).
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
| `npm run reset-project` | Remove the example app, keep the shell (once, at the start) |
| `npm run new:feature <name>` | Scaffold a feature behind a release switch (`-- --shipped` for none) |
| `npm run open-link -- <path>` | Open a deep link in the running simulator or emulator |
| `npm run typecheck` / `lint` / `test` / `format` | One check at a time |

## What has been verified

`npm run check` passes: type-check, lint (layer boundaries tested with deliberate violations) and 52 tests in both release and preview mode, covering token refresh, sign-in, translations, order parsing, deep link parsing and the sign-in wait, the release switches and the props-order lint rule. `npm run check:release` passes, and fails as expected when unshipped code is imported on purpose. The new-project flow (`rename` → `reset-project` → `new:feature`) is checked in CI by `.github/workflows/boilerplate.yml`. The app runs as an iOS development build on a simulator, where deep links were walked through: a link while signed out waits for sign-in and then opens, a link while signed in opens directly, and a link outside the allowlist goes home. A cold-start link was covered by unit tests only, because a development build opens its launcher on cold start; check it once in a release build. Android has not been run on an emulator yet.

## Notes

- **Web is a preview target.** The refresh token is kept in memory there (no secure store on web), and `Alert` dialogs do not show.
- **Rotation is allowed** (`orientation: 'default'`). Width breakpoints (`xs`, `sm`, `md`, `lg`) and `rt.isLandscape` handle tablets and landscape.
- **Dependency versions** are pinned and were at least two weeks old when added, except where Expo SDK 58 sets the version. `@hookform/resolvers` stays on 5.9 because 6.0.0 fails to install.
