# src/shared/storage/

Fast, synchronous key-value storage on the device, backed by [MMKV](https://github.com/mrousavy/react-native-mmkv).

## Files

| File              | Purpose                                                                               |
| ----------------- | ------------------------------------------------------------------------------------- |
| `storage.ts`      | The app's single MMKV instance (private) and the functions to read and write it.      |
| `storage.test.ts` | Tests for `setItem` / `getItem` (round trip, missing key, invalid or outdated value). |

## Usage

```ts
import { z } from 'zod';

import { getItem, removeItem, setItem } from '@/shared/storage/storage';

const onboardingSchema = z.object({ seenAt: z.number() });

setItem('onboarding', { seenAt: Date.now() });
const onboarding = getItem('onboarding', onboardingSchema); // { seenAt: number } | null
removeItem('onboarding');
```

| Function                | What it does                                                                       |
| ----------------------- | ---------------------------------------------------------------------------------- |
| `setItem(key, value)`   | Saves any JSON-serializable value.                                                 |
| `getItem(key, schema)`  | Reads and validates with a zod schema. Missing, unreadable or mismatched → `null`. |
| `removeItem(key)`       | Deletes one key.                                                                   |
| `hasItem(key)`          | Whether a key exists.                                                              |
| `clearStorage()`        | Deletes every key (read the note below before using it).                           |
| `getString`/`setString` | Raw strings, for adapters that serialize on their own (`src/shared/zustand/`).     |

- `getItem` always takes a schema: the value on disk may have been written by an older app version.
- Never import `react-native-mmkv` directly or create another instance; go through these functions.
- `clearStorage()` empties the disk only: Zustand stores keep their in-memory state and write it back on their next change. It also deletes `auth.installed`, so the next launch signs the user out (see `restoreSession`). To forget one user's data at sign-out, use `onSessionEnd` (`src/shared/api/README.md`) instead.
- Prefix keys with their owner (`auth.installed`, `chat.lastOpened`) so they do not collide.
- For state that React renders, use a persisted Zustand store (`src/shared/zustand/`) instead of reading storage in a component.

## Never store secrets here

MMKV is not encrypted. Tokens go through `src/shared/api/tokens.ts`, which uses Keychain / Keystore. Server data belongs in TanStack Query, not here; use this for user preferences and small client state.
