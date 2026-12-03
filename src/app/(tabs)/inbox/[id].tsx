import { useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { InboxDetailScreen } from '@/features/inbox';
import { EmptyState, Screen } from '@/shared/ui';

const routeParamsSchema = z.object({ id: z.string().regex(/^\d+$/) });

export default function InboxDetailRoute() {
  const { t } = useTranslation();
  const params = routeParamsSchema.safeParse(useLocalSearchParams());

  if (!params.success) {
    return (
      <Screen>
        <EmptyState title={t('not_found.title')} body={t('not_found.body')} />
      </Screen>
    );
  }
  return <InboxDetailScreen messageId={params.data.id} />;
}
