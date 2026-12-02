# src/bootstrap/

One-time wiring that connects features to shared services at startup. It is the composition root: the only layer that may import `src/mocks/`, and only route files import it.

## Files

| File                | Purpose                                                                                                                                                                                                                                                          |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bootstrap.ts`      | Runs once before the first render: starts i18n, switches to the mock API when `API_URL` is empty, connects TanStack Query to app focus and network, and sets what happens when a session ends (clear caches, show sign-in; stores reset through `onSessionEnd`). |
| `AppProviders.tsx`  | React context providers (TanStack Query). There is no theme provider: Unistyles needs none.                                                                                                                                                                      |
| `deepLinks.ts`      | Turns an incoming URL into an app path. Only paths in `LINK_ROUTES` open; anything else goes home. A link that needs a session waits until the user signs in.                                                                                                    |
| `deepLinks.test.ts` | Tests the parsing, the allowlist and the wait for sign-in.                                                                                                                                                                                                       |

## Deep links

To make a screen openable from a link, add a `{ pattern, requiresSession }` entry to `LINK_ROUTES`, then try it:

```bash
npm run open-link -- /settings
```

The route file must still validate its params: the allowlist decides _which_ screens open, not whether the values are valid. Full guide: [`docs/deep-links.md`](../../docs/deep-links.md).

## Keep in mind

- React Compiler compiles hooks here too. Do not read and reset a module-level variable inside a hook; do it in a plain function (see `takePendingLink` in `deepLinks.ts`).
- Add new app-wide services to `bootstrap()`, not to a screen's `useEffect`.
