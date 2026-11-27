# AGENTS.md

This app follows the Worlder React Native handbook (worlder-mobile-cookbook). Rule IDs like `NAM-4` refer to it.

## Which instructions win

1. This file
2. Worlder skills (`worlder-rn-*`)
3. Third-party skills (for example Callstack's agent-skills)

## Before you finish any task

```bash
npm run check   # type-check + ESLint (zero warnings, layer boundaries) + Jest in release and preview mode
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

- **Unfinished work:** merge to `main` behind a release switch in `release-switches.json`. Replacing live code: add a seam first, then the new version behind a switch. Run `npm run check:release`.
- **Native code:** never edit `ios/` or `android/`; they are generated. Use `app.config.ts` or a config plugin in `plugins/`, then `npm run prebuild`. Add packages with `npx expo install`.
- **API:** zod schema named `response…` / `request…` → fetcher with `parseResponse` → query factory → `useQuery`. One hook per mutation. Never `useEffect` + fetch.
- **Forms:** react-hook-form + `zodResolver(<request schema>)`, `FormTextInput`, never `watch()`, submit from a named function.
- **Text:** `t` from `useTranslation(['feature', 'common'])`; add every key to both `en` and `id` (a test enforces it). Outside React only: `i18n.t()`.
- **Styling:** `StyleSheet` from `react-native-unistyles`, theme tokens only, variants for state, `withUnistyles` for non-style props, never `useUnistyles()` in screens. Merge styles with `[]`.
- **Props order (CMP-11):** value props, then component props (PascalCase, `ListEmptyComponent`), then function props (`onPress`, `renderItem`, `keyExtractor`). `npm run lint:fix` reorders them.
- **Components:** `function` declarations, named exports.
- **React Compiler is on:** no `useMemo` / `useCallback` / `memo` for performance.
- **Secrets:** nothing secret in `app.config.ts` or `EXPO_PUBLIC_*`; tokens only through `src/shared/api/tokens.ts`.

## App-specific notes

<!-- Fill in: backend, anything that differs from the handbook and why. -->
