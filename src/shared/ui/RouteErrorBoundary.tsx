import { ErrorState } from './ErrorState';
import { Screen } from './Screen';

import type { ErrorBoundaryProps } from 'expo-router';

// Export from each route file as `ErrorBoundary` so a crash stays inside that screen (ERR-3).
export function RouteErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return (
    <Screen>
      <ErrorState error={error} onRetry={retry} />
    </Screen>
  );
}
