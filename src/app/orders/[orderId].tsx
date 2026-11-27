// Demo route (removed by `npm run reset-project`).
import { useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { OrderDetailsScreen } from '@/features/orders';
import { EmptyState, Screen } from '@/shared/ui';

export { RouteErrorBoundary as ErrorBoundary } from '@/shared/ui';

// Route params are untrusted input, like a deep link (DL-2, SEC-2).
const routeParamsSchema = z.object({ orderId: z.string().regex(/^ord_[a-z0-9]+$/) });

export default function OrderDetailsRoute() {
  const { t } = useTranslation();
  const params = routeParamsSchema.safeParse(useLocalSearchParams());

  if (!params.success) {
    return (
      <Screen>
        <EmptyState title={t('not_found.title')} body={t('not_found.body')} />
      </Screen>
    );
  }
  return <OrderDetailsScreen orderId={params.data.orderId} />;
}
