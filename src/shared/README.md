# src/shared/

Business-agnostic building blocks: code that would work unchanged in any app. If a file mentions a business word (order, chat, invoice), it belongs in a feature or an entity instead.

`shared/` imports nothing above it: no features, entities, bootstrap, mocks or routes. ESLint enforces this.

| Folder     | Purpose                                                                                               |
| ---------- | ----------------------------------------------------------------------------------------------------- |
| `api/`     | HTTP client, token storage and refresh, `ApiError`, zod helpers, TanStack Query client                |
| `config/`  | Per-channel config (`env`) and runtime feature flags                                                  |
| `i18n/`    | i18next setup, translations (`en`, `id`), language setting                                            |
| `lib/`     | Small pure helpers: logger, date and money formatting                                                 |
| `storage/` | MMKV key-value storage: `setItem`, `getItem` (zod-validated), `removeItem`, `hasItem`, `clearStorage` |
| `theme/`   | Design tokens, light and dark themes, theme setting, Unistyles setup                                  |
| `ui/`      | The UI kit: `Stack`, `Box`, `Text`, `Button`, `FormTextInput`…                                        |
| `zustand/` | Zustand helpers: `persistStorage` for the `persist` middleware                                        |

Each folder has its own README.
