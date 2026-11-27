import { AppState, Platform } from 'react-native';

import NetInfo from '@react-native-community/netinfo';
import { focusManager, onlineManager, QueryCache, QueryClient } from '@tanstack/react-query';

import { logError } from '@/shared/lib/logger';

import { isApiError } from './ApiError';

const MAX_QUERY_RETRIES = 2;

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: function reportQueryError(error, query) {
      logError(error, { queryKey: query.queryKey });
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      // Never retry 4xx: the same request fails the same way.
      retry: (failureCount, error) =>
        !(isApiError(error) && error.isClientError) && failureCount < MAX_QUERY_RETRIES,
    },
    mutations: { retry: 0 },
  },
});

// React Native has no window events: connect network state and app foreground to React Query.
export function connectQueryClientToDevice() {
  onlineManager.setEventListener(function listenToNetwork(setOnline) {
    return NetInfo.addEventListener((state) => setOnline(state.isConnected !== false));
  });
  if (Platform.OS === 'web') return;
  focusManager.setEventListener(function listenToAppState(setFocused) {
    const subscription = AppState.addEventListener('change', (status) =>
      setFocused(status === 'active'),
    );
    return function stopListening() {
      subscription.remove();
    };
  });
}
