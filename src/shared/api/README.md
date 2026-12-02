# src/shared/api/

Everything between a feature and the network.

## How a request flows

```text
feature fetcher ─► httpClient ─► transport ─► server (or the mock API in development)
       ▲                │
       └─ parseResponse ┘  (zod: a wrong shape becomes ApiError('invalid_response'))
```

A feature never calls `fetch`. It writes a fetcher that calls `httpClient` and parses the result:

```ts
export async function getChats() {
  return parseResponse(responseChatListSchema, await httpClient.get('/chats'));
}
```

Then a query factory (`chatQueries.list()`) and `useQuery` in the screen. See `src/features/*/api/` for complete examples.

## Files

| File                 | Purpose                                                                                                                                                                                                                                                                                                        |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `httpClient.ts`      | `get` / `post` / `put` / `patch` / `delete`. Adds the access token; on a 401 refreshes once (concurrent 401s share one refresh) and retries; ends the session only if the server refuses the refresh (offline or a 5xx keeps the user signed in). Requests time out after 30 s. Builds URLs from `env.apiUrl`. |
| `ApiError.ts`        | The only error the HTTP layer throws: `status` and a `code` that screens turn into translated text. `status: 0` means no response (network or invalid shape).                                                                                                                                                  |
| `parseResponse.ts`   | Validates a response with a zod schema. Use it in every fetcher.                                                                                                                                                                                                                                               |
| `parseItems.ts`      | Lenient list parsing: a broken item is logged and dropped. Only for feeds where partial data is better than an error screen.                                                                                                                                                                                   |
| `paginated.ts`       | Wraps an item schema in the page envelope (`data`, `page`, `totalPages`). Adjust it to your API.                                                                                                                                                                                                               |
| `tokens.ts`          | The only place tokens live: access token in memory, refresh token in Keychain / Keystore (`expo-secure-store`).                                                                                                                                                                                                |
| `tokenSchemas.ts`    | zod schema for the token pair.                                                                                                                                                                                                                                                                                 |
| `session.ts`         | `endSession()`: clears tokens, runs every reset registered with `onSessionEnd()`, then the handler `src/bootstrap` registers (clear caches, show sign-in).                                                                                                                                                     |
| `queryClient.ts`     | The TanStack Query client: no retries on 4xx, refetch on app focus and when the network comes back.                                                                                                                                                                                                            |
| `httpClient.test.ts` | Tests for the token refresh and session end, including offline refresh and sign-out during a refresh.                                                                                                                                                                                                          |

## Stores with the user's data

A store that holds the signed-in user's data (drafts, cart, filters) must be emptied when the session ends, or the next user on the device sees it. Register its reset once, next to the store:

```ts
onSessionEnd(() => useCartStore.setState(initialCartState));
```

Device preferences (theme, language) stay: do not register them.

## Pointing at a real backend

Set `API_URL` in `.env.<channel>` (`.env.dev` for your own development build) or the EAS environment. See [`.env.example`](../../../.env.example).
