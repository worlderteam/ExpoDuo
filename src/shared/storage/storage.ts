import { createMMKV } from 'react-native-mmkv';

import { logError } from '@/shared/lib/logger';

import type { z } from 'zod';

// The single MMKV instance for the app. Never store secrets here (SM-5).
const mmkv = createMMKV({ id: 'app-storage' });

// Saves any JSON-serializable value under `key`.
export function setItem<Value>(key: string, value: Value) {
  mmkv.set(key, JSON.stringify(value));
}

// Reads a value saved with `setItem`. What is on disk may come from an older app version, so it is
// validated like an API response: a missing, unreadable or mismatched value returns `null`.
export function getItem<Schema extends z.ZodType>(
  key: string,
  schema: Schema,
): z.output<Schema> | null {
  const raw = mmkv.getString(key);
  if (raw === undefined) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    logError(error, { reason: 'invalid_storage_json', key });
    return null;
  }

  const result = schema.safeParse(parsed);
  if (!result.success) {
    logError(result.error, { reason: 'invalid_storage_value', key });
    return null;
  }
  return result.data;
}

export function removeItem(key: string) {
  mmkv.remove(key);
}

export function hasItem(key: string) {
  return mmkv.contains(key);
}

// Removes every key, including persisted Zustand stores (theme, language).
export function clearStorage() {
  mmkv.clearAll();
}

// Raw strings, for adapters that serialize on their own (the Zustand `persist` adapter).
export function getString(key: string): string | null {
  return mmkv.getString(key) ?? null;
}

export function setString(key: string, value: string) {
  mmkv.set(key, value);
}
