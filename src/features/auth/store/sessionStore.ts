import { create } from 'zustand';

import { isApiError } from '@/shared/api/ApiError';
import { refreshTokens } from '@/shared/api/httpClient';
import { endSession } from '@/shared/api/session';
import { tokens } from '@/shared/api/tokens';
import { hasItem, setItem } from '@/shared/storage/storage';

export type SessionStatus = 'checking' | 'signedIn' | 'signedOut';

type SessionState = {
  status: SessionStatus;
};

// Not persisted: the source of truth is the refresh token in secure storage (DF-4).
const useSessionStore = create<SessionState>()(() => ({ status: 'checking' }));

export function useSessionStatus() {
  return useSessionStore((state) => state.status);
}

// For code outside React (deep link handling): the status right now, without subscribing.
export function getSessionStatus(): SessionStatus {
  return useSessionStore.getState().status;
}

export function markSignedIn() {
  useSessionStore.setState({ status: 'signedIn' });
}

export function markSignedOut() {
  useSessionStore.setState({ status: 'signedOut' });
}

const INSTALLED_KEY = 'auth.installed';

// Called once at startup: a stored refresh token means the user can skip sign-in.
// Never throws, so startup never hangs on 'checking'.
export async function restoreSession() {
  try {
    await forgetTokensFromPreviousInstall();
    const refreshToken = await tokens.getRefreshToken();
    if (!refreshToken) {
      markSignedOut();
      return;
    }
    await refreshTokens();
    markSignedIn();
  } catch (error) {
    // Offline at startup: keep the session; the next request refreshes the token again.
    if (isApiError(error) && error.code === 'network_error') markSignedIn();
    else markSignedOut();
  }
}

// iOS keeps Keychain items after the app is deleted; MMKV data is deleted with it. On the first
// launch of a new install, drop a refresh token left by the previous one (a resold device).
async function forgetTokensFromPreviousInstall() {
  if (hasItem(INSTALLED_KEY)) return;
  await tokens.clear();
  setItem(INSTALLED_KEY, true);
}

export function signOut() {
  return endSession('signed_out');
}
