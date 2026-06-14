import { QueryClient } from '@tanstack/react-query';

import { isApiError } from './api/ApiError';

/**
 * Единый QueryClient. Ретраи завязаны на тип ошибки: клиентские 4xx (кроме 429)
 * не повторяем — это бессмысленно; сетевые и 5xx повторяем до 2 раз.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        if (isApiError(error)) {
          const { status } = error;
          if (status >= 400 && status < 500 && status !== 429) return false;
        }
        return failureCount < 2;
      },
    },
    mutations: {
      retry: false,
    },
  },
});
