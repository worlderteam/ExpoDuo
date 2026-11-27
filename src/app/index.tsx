// Route files stay thin (STR-15): read params, render a feature screen.
import { OrderListScreen } from '@/features/orders';

export { RouteErrorBoundary as ErrorBoundary } from '@/shared/ui';

export default function OrdersRoute() {
  return <OrderListScreen />;
}
