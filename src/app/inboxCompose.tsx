import { useTranslation } from 'react-i18next';

import { release as inboxCompose } from '@/features/inboxCompose';
import { EmptyState, Screen } from '@/shared/ui';

export { RouteErrorBoundary as ErrorBoundary } from '@/shared/ui';

export default function InboxComposeRoute() {
  const { t } = useTranslation();

  // Feature switch off in this channel: show "not found".
  if (!inboxCompose) {
    return (
      <Screen>
        <EmptyState title={t('not_found.title')} body={t('not_found.body')} />
      </Screen>
    );
  }
  return <inboxCompose.InboxComposeScreen />;
}
