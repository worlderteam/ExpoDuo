# src/features/

One folder per capability the user sees: sign-in, settings, chat, checkout. A feature owns its screens, components, API calls and state.

## Anatomy

```text
features/<name>/
  api/          zod schemas (response… / request…), fetchers, query factories, mutation hooks
  components/   UI used only by this feature
  screens/      full screens, rendered by route files in src/app/
  store/        Zustand stores for client state (only when needed)
  utils/        pure helpers for this feature
  index.ts      the public API: the only file other code may import
```

Only create the folders you need.

## Features in this project

| Feature     | Purpose                                 |
| ----------- | --------------------------------------- |
| `auth/`     | Sign-in form, session status, sign-out. |
| `home/`     | The first screen after sign-in.         |
| `settings/` | Theme, language and sign-out.           |

<!-- #region demo -->

**Example app** (removed by `npm run reset-project`):

- `orders/`: list, details, cancel, and the `OrderItem` seam.
- `order-search/`: unfinished work behind a feature switch (on in development and qa).
- `order-item-v2/`: replacing live code behind a seam and a feature switch (on in development, qa and uat).

<!-- #endregion demo -->

`_disabled.ts` is not a feature: it replaces the `index.ts` of every feature that `features.json` turns off for the channel being built, so that code is left out of the bundle.

## Adding a feature

```bash
npm run new:feature chat                # behind a feature switch (on for development and qa)
npm run new:feature chat -- --shipped   # ships right away
```

The generator creates the folder, a route, translations in `en` and `id`, a mock API handler and a test, and wires them in. Replace the sample schema with your API's.

## Rules

- Other code imports a feature only through `@/features/<name>`. Inside a feature, files import each other with `@/features/<name>/...`.
- A feature may use another feature's public API, entities and shared code. It never imports `src/app`, `src/bootstrap` or `src/mocks`.
- Unfinished work merges to `main` behind a switch in `features.json`. Run `npm run check:release` to prove it is not in the production bundle.
- Data a second feature needs moves to `src/entities/`.
