<!-- Keep the PR small: one feature, fix or refactor. Rule IDs (NAM-4, SEC-1...) refer to the Worlder React Native handbook. -->

## What and why

<!-- What does this change, and why? Link the ticket. -->

-

Ticket:

## Type

- [ ] New feature (behind a switch in `features.json`)
- [ ] Shipping a feature (`"production": true`)
- [ ] Bug fix
- [ ] Refactor / no visible change
- [ ] Tooling, CI or docs

## Checklist

- [ ] `npm run check` passes (type-check, lint with zero warnings, tests for production and qa)
- [ ] Code is in the right layer (`app` → `bootstrap` → `features` → `entities` → `shared`) and imported through `index.ts`
- [ ] Unfinished work is behind a feature switch, and `npm run check:release` passes
- [ ] API calls follow schema → fetcher with `parseResponse` → query factory → `useQuery`; no `useEffect` + fetch
- [ ] Every new text key is in both `en` and `id`
- [ ] Styles use theme tokens only (no hard-coded colors or sizes)
- [ ] No secrets in `app.config.ts`, `.env.*` or `EXPO_PUBLIC_*`
- [ ] New signed-in screens are inside the signed-in `Stack.Protected` in `src/app/_layout.tsx`
- [ ] New deep links are in `LINK_ROUTES` and the route validates its params
- [ ] No edits to `ios/` or `android/` (use `app.config.ts` or a plugin in `plugins/`)
- [ ] READMEs updated for any folder whose files changed
- [ ] Tested on iOS
- [ ] Tested on Android

## New dependencies

<!-- For each: why it is needed, and that it passes the library policy (handbook section 22). Added with `npx expo install`? Write "None" if there are none. -->

None

## Screenshots or video

<!-- For UI changes: before and after, light and dark. Delete this section if there is no UI change. -->

| Before | After |
| ------ | ----- |
|        |       |
