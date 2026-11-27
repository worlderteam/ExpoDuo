import { useTranslation } from 'react-i18next';

import { isApiError } from '@/shared/api/ApiError';

import { Button } from './Button';
import { Stack } from './Stack';
import { Text } from './Text';

export type ErrorStateProps = {
  error: unknown;
  onRetry?: () => void;
};

// Shows a translated message for the error code, never the server's message (ERR-4).
export function ErrorState({ error, onRetry }: ErrorStateProps) {
  const { t } = useTranslation();
  const message =
    isApiError(error) && error.code === 'network_error' ? t('errors.network') : t('errors.unknown');

  return (
    <Stack isFlex align="center" justify="center" gap="md" padding="xl">
      <Text tone="muted" align="center">
        {message}
      </Text>
      {onRetry ? (
        <Button label={t('retry')} variant="outline" tone="neutral" onPress={onRetry} />
      ) : null}
    </Stack>
  );
}
