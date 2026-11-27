import { create } from 'zustand';

import { refreshTokens } from '@/shared/api/httpClient';
import { endSession } from '@/shared/api/session';
import { tokens } from '@/shared/api/tokens';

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

// Called once at startup: a stored refresh token means the user can skip sign-in.
export async function restoreSession() {
  const refreshToken = await tokens.getRefreshToken();
  if (!refreshToken) {
    markSignedOut();
    return;
  }
  try {
    await refreshTokens();
    markSignedIn();
  } catch {
    markSignedOut();
  }
}

export function signOut() {
  return endSession('signed_out');
}
