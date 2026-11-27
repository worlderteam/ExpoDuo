# src/mocks/

An in-app fake API for development. When `API_URL` is empty (the default in `env/development.env`), `src/bootstrap/bootstrap.ts` swaps the HTTP transport for `mockTransport`, so the app runs without a backend. Release channels (QA, UAT, production) must set a real `https://` URL, so mocks never reach them.

Sign in with **any email** and the password **`password`**. Access tokens expire after 2 minutes, so the token refresh runs during normal use.

## Files

| File                       | Purpose                                                                                                                        |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `mockTransport.ts`         | Entry point: adds a small delay, handles sign-in and refresh, checks the token, then asks each handler in `protectedHandlers`. |
| `mockHttp.ts`              | Types and helpers for handlers: `ok()`, `error()`, `asRecord()`.                                                               |
| `handlers/authHandlers.ts` | `/auth/sign-in`, `/auth/refresh`, `/me`.                                                                                       |

<!-- #region demo -->

**Example app** (removed by `npm run reset-project`): `handlers/orderHandlers.ts` serves the order endpoints from the sample data in `handlers/orderFixtures.ts`.

<!-- #endregion demo -->

## Adding a handler

A handler returns a response when it recognises the request, or `undefined` to let the next one try:

```ts
export function handleChat({ method, path }: MockRequest): MockResponse | undefined {
  if (method === 'GET' && path === '/chat') return ok([{ id: 'c_1', title: 'Hello' }]);
  return undefined;
}
```

Add it to `protectedHandlers` in `mockTransport.ts`, above the `@new-feature:mock-handlers` marker (keep the marker). `npm run new:feature` does this for you.

Return the same JSON shape your real API returns, so the zod schemas are tested against it.
