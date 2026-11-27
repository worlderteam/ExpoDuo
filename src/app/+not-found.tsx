import { useTranslation } from 'react-i18next';

import { EmptyState, Screen } from '@/shared/ui';

export default function NotFoundRoute() {
  const { t } = useTranslation();
  return (
    <Screen>
      <EmptyState title={t('not_found.title')} body={t('not_found.body')} />
    </Screen>
  );
}
