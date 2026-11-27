import { Platform } from 'react-native';

import * as SecureStore from 'expo-secure-store';

import type { ResponseTokenPair } from './tokenSchemas';

const REFRESH_TOKEN_KEY = 'worlder.refresh_token';

// The access token lives in memory only; the refresh token in Keychain / Keystore (DF-4).
let accessToken: string | undefined;

// expo-secure-store has no web support: the web preview keeps the refresh token in memory.
const webFallback = new Map<string, string>();
const isWeb = Platform.OS === 'web';

export const tokens = {
  getAccessToken: () => accessToken,
  getRefreshToken: async (): Promise<string | null> =>
    isWeb
      ? (webFallback.get(REFRESH_TOKEN_KEY) ?? null)
      : SecureStore.getItemAsync(REFRESH_TOKEN_KEY),
  save: async (pair: ResponseTokenPair) => {
    accessToken = pair.accessToken;
    if (isWeb) webFallback.set(REFRESH_TOKEN_KEY, pair.refreshToken);
    else await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, pair.refreshToken);
  },
  clear: async () => {
    accessToken = undefined;
    if (isWeb) webFallback.delete(REFRESH_TOKEN_KEY);
    else await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  },
};
