import { signOut } from '@/features/auth';
import { SettingsScreen } from '@/features/settings';

export { RouteErrorBoundary as ErrorBoundary } from '@/shared/ui';

// The route composes two features (STR-5): settings shows the button, auth signs out.
export default function SettingsRoute() {
  return <SettingsScreen onSignOut={signOut} />;
}
