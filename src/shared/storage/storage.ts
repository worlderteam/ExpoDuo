import { createMMKV } from 'react-native-mmkv';

import type { StateStorage } from 'zustand/middleware';

// The single MMKV instance for the app. Never store secrets here (SM-5).
export const storage = createMMKV({ id: 'app-storage' });

// Adapter so Zustand `persist` can write to MMKV synchronously.
export const zustandStorage: StateStorage = {
  getItem: (key) => storage.getString(key) ?? null,
  setItem: (key, value) => {
    storage.set(key, value);
  },
  removeItem: (key) => {
    storage.remove(key);
  },
};
