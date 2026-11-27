import { queryOptions } from '@tanstack/react-query';

import { getMe } from './userApi';

export const userQueries = {
  all: () => ['user'] as const,
  me: () =>
    queryOptions({
      queryKey: [...userQueries.all(), 'me'] as const,
      queryFn: getMe,
      staleTime: 5 * 60_000,
    }),
};
