// Route files stay thin (STR-15): read params, render a feature screen.
import { HomeScreen } from '@/features/home';

export { RouteErrorBoundary as ErrorBoundary } from '@/shared/ui';

export default function HomeRoute() {
  return <HomeScreen />;
}
