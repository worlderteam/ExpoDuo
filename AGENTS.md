# AGENTS.md

This app follows the Worlder React Native handbook (worlder-mobile-cookbook). Rule IDs like `NAM-4` refer to it.

## Which instructions win

1. This file
2. Worlder skills (`worlder-rn-*`)
3. Third-party skills (for example Callstack's agent-skills)

## Before you finish any task

```bash
npm run check   # type-check + ESLint (zero warnings, layer boundaries) + Jest for the production and qa channels
```

## Where code goes

- `src/app/`: route files only (Expo Router). Read and validate params, render a feature screen.
- `src/bootstrap/`: one-time wiring (i18n, mock API, session end). The only place that imports `src/mocks/`.
- `src/features/<name>/`: one folder per capability (`api/`, `components/`, `screens/`, `index.ts`).
- `src/entities/<noun>/`: business data used by two or more features.
- `src/shared/`: business-agnostic code: UI kit, API client, theme, i18n, config.
- Imports go down only: app → bootstrap → features → entities → shared. Use `@/`, never `../`.
  Other code reaches a feature or entity only through its `index.ts`.

## Rules you will need most

- **Unfinished work:** merge to `main` behind a feature switch in `features.json` (`env` on/off per channel; `"production": true` = shipped). Replacing live code: add a seam first, then the new version behind a switch. Run `npm run check:release`.
- **Native code:** never edit `ios/` or `android/`; they are generated. Use `app.config.ts` or a config plugin in `plugins/`, then `npm run prebuild`. Add packages with `npx expo install`.
- **API:** zod schema named `response…` / `request…` → fetcher with `parseResponse` → query factory → `useQuery`. One hook per mutation. Never `useEffect` + fetch.
- **Forms:** react-hook-form + `zodResolver(<request schema>)`, `FormTextInput`, never `watch()`, submit from a named function.
- **Text:** `t` from `useTranslation(['feature', 'common'])`; add every key to both `en` and `id` (a test enforces it). Outside React only: `i18n.t()`.
- **Styling:** `StyleSheet` from `react-native-unistyles`, theme tokens only, variants for state, `withUnistyles` for non-style props, never `useUnistyles()` in screens. Merge styles with `[]`.
- **Props order (CMP-11):** value props, then component props (PascalCase, `ListEmptyComponent`), then function props (`onPress`, `renderItem`, `keyExtractor`). `npm run lint:fix` reorders them.
- **Components:** `function` declarations, named exports.
- **React Compiler is on:** no `useMemo` / `useCallback` / `memo` for performance.
- **Storage:** state the UI renders → a Zustand store; persist it with `persist(..., { storage: persistStorage })` from `@/shared/zustand/persistStorage`. Other local data → `setItem` / `getItem(key, schema)` from `@/shared/storage/storage`. Never import `react-native-mmkv` directly.
- **Secrets:** nothing secret in `app.config.ts` or `EXPO_PUBLIC_*`; tokens only through `src/shared/api/tokens.ts`.

## App-specific notes

- **Folder READMEs:** every main folder has a `README.md` describing its purpose and rules. Read it before adding code there, and update it when you add, rename or remove a file it lists.

<!-- Fill in: backend, anything that differs from the handbook and why. -->

- **Channel config:** public per-channel values (`API_URL`, `LINK_HOST`) live in gitignored `.env.dev` / `.env.qa` / `.env.uat` / `.env.prod` (examples in `.env.example`), or in EAS environment variables → `app.config.ts` (zod-validated) → `extra` → `env` from `src/shared/config/env.ts`. Never read `process.env` in `src/`.
- **New feature:** start with `npm run new:feature <name>`; it wires routes, translations, mocks and the feature switch.
- **Markers:** keep every `@new-feature:` comment (the generator inserts above it).

<!-- #region demo -->

- **Demo code:** demo-only code sits between `#region demo` / `#endregion demo` or in `DEMO_PATHS` of `scripts/reset-project.js` (a library only demo code uses goes in `DEMO_DEPENDENCIES`); never put region markers around imports (import sorting moves them).

<!-- #endregion demo -->

- **Deep links:** a path opens from outside the app only if it is in `LINK_ROUTES` (`src/bootstrap/deepLinks.ts`); validate its params in the route file too.
- **Protected routes:** every signed-in screen must be listed inside the signed-in `Stack.Protected` in `src/app/_layout.tsx`; an unlisted route is reachable while signed out.
