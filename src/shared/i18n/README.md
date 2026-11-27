# src/shared/i18n/

Translations with typed keys: a key that does not exist fails the type-check.

## Files

| File                  | Purpose                                                                                          |
| --------------------- | ------------------------------------------------------------------------------------------------ |
| `i18n.ts`             | Creates the i18next instance, lists the languages, makes keys typed.                             |
| `languageSettings.ts` | The user's language choice (`system`, `en`, `id`), saved in MMKV.                                |
| `locales/<lang>/`     | One JSON file per namespace (`common`, `auth`, `settings`…) and an `index.ts` that exports them. |
| `locales.test.ts`     | Fails when a key exists in one language but not the other.                                       |

## Using translations

```tsx
const { t } = useTranslation(['chat', 'common']);
t('title'); // from chat.json
t('common:retry'); // from common.json
```

Outside React (rare), use `i18n.t()` from `i18n.ts`.

## Adding text

- **A key:** add it to the namespace file in **both** `en/` and `id/`.
- **A namespace:** create `locales/en/<name>.json` and `locales/id/<name>.json`, then export them from both `index.ts` files: `export { default as chat } from './chat.json';`. (`npm run new:feature` does this.)
- **A language:** add `locales/<lang>/` with every namespace, then add it to `resources` in `i18n.ts`.

Dates and money are formatted with `formatDate` and `formatMoney` from `@/shared/lib`, never by hand.
