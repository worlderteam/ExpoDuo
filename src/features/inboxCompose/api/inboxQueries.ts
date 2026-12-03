import { queryOptions } from '@tanstack/react-query';

import { getInboxItems } from './inboxApi';

// Query factory (RQ-1): key-only entries for invalidation, queryOptions entries for reading.
export const inboxQueries = {
  all: () => ['inboxCompose'] as const,
  list: () =>
    queryOptions({
      queryKey: [...inboxQueries.all(), 'list'] as const,
      queryFn: getInboxItems,
    }),
};
