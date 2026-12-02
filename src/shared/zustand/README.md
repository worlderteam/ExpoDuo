# src/shared/zustand/

Shared helpers for [Zustand](https://zustand.docs.pmnd.rs/) stores. The stores themselves live next to the code that owns them (a feature's `store/`, or `shared/theme`, `shared/i18n`).

## Files

| File                | Purpose                                                                                       |
| ------------------- | --------------------------------------------------------------------------------------------- |
| `persistStorage.ts` | `persistStorage`: the `persist` middleware storage, saving to MMKV via `src/shared/storage/`. |

## Persisting a store

```ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { persistStorage } from '@/shared/zustand/persistStorage';

const useChatDraftsStore = create<ChatDraftsState>()(
  persist(createState, {
    name: 'chat-drafts',
    version: 1,
    storage: persistStorage,
    partialize: (state) => ({ drafts: state.drafts }),
  }),
);
```

- Always set `version` and `partialize` (persist data only, never `actions`). Bump `version` and add `migrate` when the persisted shape changes.
- MMKV is synchronous, so the store is hydrated before the first render.
- A store with the signed-in user's data registers a reset with `onSessionEnd` from `@/shared/api/session`, so sign-out empties it (memory and disk).
- See `src/shared/theme/themeSettings.ts` for a complete example. Never persist secrets or server data.
