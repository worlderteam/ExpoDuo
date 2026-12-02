import { createJSONStorage } from 'zustand/middleware';

import { getString, removeItem, setString } from '@/shared/storage/storage';

import type { StateStorage } from 'zustand/middleware';

// Zustand `persist` serializes the state itself, so this adapter passes raw strings to MMKV.
const mmkvStateStorage: StateStorage = {
  getItem: (name) => getString(name),
  setItem: (name, value) => {
    setString(name, value);
  },
  removeItem: (name) => {
    removeItem(name);
  },
};

// Pass to `persist(..., { storage: persistStorage })`. Writes are synchronous, so a persisted
// store is hydrated before the first render.
export const persistStorage = createJSONStorage(() => mmkvStateStorage);
