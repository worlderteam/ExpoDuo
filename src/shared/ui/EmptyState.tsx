import { Stack } from './Stack';
import { Text } from './Text';

import type { ReactNode } from 'react';

export type EmptyStateProps = {
  title: string;
  body?: string;
  action?: ReactNode;
};

export function EmptyState({ title, body, action }: EmptyStateProps) {
  return (
    <Stack isFlex align="center" justify="center" gap="sm" padding="xl">
      <Text variant="title" align="center">
        {title}
      </Text>
      {body ? (
        <Text tone="muted" align="center">
          {body}
        </Text>
      ) : null}
      {action ?? null}
    </Stack>
  );
}
