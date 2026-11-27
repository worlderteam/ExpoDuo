# src/shared/storage/

Fast, synchronous key-value storage on the device.

`storage.ts` creates the app's single [MMKV](https://github.com/mrousavy/react-native-mmkv) instance and an adapter so Zustand `persist` can save stores to it:

```ts
persist(createState, { name: 'chat-drafts', storage: createJSONStorage(() => zustandStorage) });
```

See `src/shared/theme/themeSettings.ts` for a complete example.

## Never store secrets here

MMKV is not encrypted. Tokens go through `src/shared/api/tokens.ts`, which uses Keychain / Keystore. Server data belongs in TanStack Query, not here; use this for user preferences and small client state.
