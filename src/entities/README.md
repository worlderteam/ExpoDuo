# src/entities/

Business data (nouns) that two or more features use: the user, a product, an account. An entity holds the zod schema, the query factory and small components that show that data.

## Entities in this project

| Entity  | Used by        | Exports                                                                |
| ------- | -------------- | ---------------------------------------------------------------------- |
| `user/` | home, settings | `responseUserSchema`, `userQueries` (the signed-in user), `UserAvatar` |

## Anatomy

```text
entities/<noun>/
  api/          <noun>Schemas.ts, <noun>Api.ts (fetchers), <noun>Queries.ts (query factory)
  components/   small display components, e.g. UserAvatar
  index.ts      the public API
```

## Rules

- An entity never imports a feature, `src/app`, `src/bootstrap` or `src/mocks`.
- Entities import each other with `import type` only.
- No actions or flows here ("cancel an order" belongs in a feature). Start in a feature, and move the data here when a second feature needs it.
