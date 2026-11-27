import { tokens } from './tokens';

export type SessionEndReason = 'signed_out' | 'session_expired';
type SessionEndHandler = (reason: SessionEndReason) => Promise<void> | void;

// shared/ cannot import features (STR-1), so the app layer registers what a session end
// means (clear caches, reset stores, show sign-in) through this one handler (DF-5).
let handleSessionEnd: SessionEndHandler | undefined;

export function setSessionEndHandler(handler: SessionEndHandler) {
  handleSessionEnd = handler;
}

export async function endSession(reason: SessionEndReason) {
  await tokens.clear();
  await handleSessionEnd?.(reason);
}
