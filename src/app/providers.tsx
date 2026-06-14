import { QueryClientProvider } from '@tanstack/react-query';
import { lazy, type ReactNode, Suspense } from 'react';

import { NotificationProvider } from '../components/feedback/NotificationProvider';
import { AuthProvider } from '../features/auth/AuthProvider';
import { queryClient } from '../lib/queryClient';
import { ThemeRegistry } from '../theme/ThemeRegistry';

// Devtools только в dev и лениво — чтобы не попадали в прод-бандл.
const ReactQueryDevtools = import.meta.env.DEV
  ? lazy(() =>
      import('@tanstack/react-query-devtools').then(module => ({
        default: module.ReactQueryDevtools,
      })),
    )
  : null;

/**
 * Единая точка композиции провайдеров уровня приложения: данные (React Query),
 * тема, уведомления и аутентификация. Порядок важен: AuthProvider использует
 * React Query и уведомления, поэтому вложен внутрь них.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeRegistry>
        <NotificationProvider>
          <AuthProvider>{children}</AuthProvider>
        </NotificationProvider>
        {ReactQueryDevtools && (
          <Suspense>
            <ReactQueryDevtools initialIsOpen={false} />
          </Suspense>
        )}
      </ThemeRegistry>
    </QueryClientProvider>
  );
}
