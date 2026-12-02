import { Platform } from 'react-native';

import * as SecureStore from 'expo-secure-store';

import type { ResponseTokenPair } from './tokenSchemas';

const REFRESH_TOKEN_KEY = 'auth.refresh_token';

// The access token lives in memory only; the refresh token in Keychain / Keystore (DF-4).
let accessToken: string | undefined;
// Changes on every `clear`, so a refresh that finishes after sign-out can tell it is too late.
let sessionId = 0;

// expo-secure-store has no web support: the web preview keeps the refresh token in memory.
const webFallback = new Map<string, string>();
const isWeb = Platform.OS === 'web';

export const tokens = {
  getAccessToken: () => accessToken,
  getSessionId: () => sessionId,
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
    sessionId += 1;
    if (isWeb) webFallback.delete(REFRESH_TOKEN_KEY);
    else await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  },
};
