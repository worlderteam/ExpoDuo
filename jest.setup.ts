import { initI18n } from './src/shared/i18n/i18n';

import 'react-native-unistyles/mocks';
import './src/shared/theme/unistyles';

// expo-secure-store has no Jest implementation: an in-memory stand-in.
jest.mock('expo-secure-store', () => {
  const store = new Map<string, string>();
  return {
    getItemAsync: jest.fn(async (key: string) => store.get(key) ?? null),
    setItemAsync: jest.fn(async (key: string, value: string) => {
      store.set(key, value);
    }),
    deleteItemAsync: jest.fn(async (key: string) => {
      store.delete(key);
    }),
  };
});

// Icon fonts load through expo-asset, which has no registry in Jest: report fonts as loaded.
jest.mock('expo-font', () => ({
  ...jest.requireActual('expo-font'),
  isLoaded: jest.fn(() => true),
  loadAsync: jest.fn(async () => undefined),
}));

initI18n('en');
