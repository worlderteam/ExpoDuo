import { tokens } from './tokens';

export type SessionEndReason = 'signed_out' | 'session_expired';
type SessionEndHandler = (reason: SessionEndReason) => Promise<void> | void;

// shared/ cannot import features (STR-1), so the app layer registers what a session end
// means (clear caches, show sign-in) through this one handler (DF-5).
let handleSessionEnd: SessionEndHandler | undefined;

export function setSessionEndHandler(handler: SessionEndHandler) {
  handleSessionEnd = handler;
}

const sessionResets = new Set<() => void>();

// A store that holds the signed-in user's data (drafts, cart) registers its reset here, so the
// next user never sees it. Device preferences (theme, language) do not. Returns an unregister.
export function onSessionEnd(reset: () => void) {
  sessionResets.add(reset);
  return () => {
    sessionResets.delete(reset);
  };
}

export async function endSession(reason: SessionEndReason) {
  try {
    await tokens.clear();
  } finally {
    // Even when the Keychain delete fails, the app must not stay signed in.
    for (const reset of sessionResets) reset();
    await handleSessionEnd?.(reason);
  }
}
