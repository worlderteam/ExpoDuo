# src/

All app code. It is split into layers, and each layer may only import the layers below it:

```text
app/        routes (Expo Router)                  ↓ may import everything below
bootstrap/  one-time wiring at startup            ↓
features/   one folder per user-facing capability ↓
entities/   business data shared by features      ↓
shared/     business-agnostic building blocks     (imports nothing above)

mocks/      development mock API, imported only by bootstrap/
```

ESLint enforces this: importing upwards, or reaching into another feature or entity instead of using its `index.ts`, fails `npm run lint` and names the rule.

## Where does my code go?

| You are writing…                                       | Put it in                                   |
| ------------------------------------------------------ | ------------------------------------------- |
| A URL the app can show (a screen)                      | `app/` (thin route) + a screen in a feature |
| Something the user does: sign in, chat, checkout       | `features/<name>/`                          |
| Data two or more features need (the user, a product)   | `entities/<noun>/`                          |
| Code with no business meaning: a button, a date format | `shared/`                                   |
| Something that runs once at startup                    | `bootstrap/`                                |
| A fake API response for development                    | `mocks/handlers/`                           |

When unsure, start inside the feature. Move code down to `entities/` or `shared/` only when a second feature needs it.

## Import rules

- Use the `@/` alias (`@/shared/ui`), never `../`.
- Import a feature or entity only through its `index.ts`: `@/features/auth`, not `@/features/auth/store/sessionStore`.
- Never read `process.env` here: use `env` from `@/shared/config/env`.

Each folder has its own README with the details.
