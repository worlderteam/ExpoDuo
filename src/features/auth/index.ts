// Public API of the auth feature (STR-2).
export { SignInScreen } from './screens/SignInScreen';
export type { SessionStatus } from './store/sessionStore';
export {
  getSessionStatus,
  markSignedOut,
  restoreSession,
  signOut,
  useSessionStatus,
} from './store/sessionStore';
