import { QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';

import { NotificationProvider } from '../components/feedback/NotificationProvider';
import { BottomNavProvider } from '../components/layout/BottomNavProvider';
import { AuthProvider } from '../features/auth/AuthProvider';
import { queryClient } from '../lib/queryClient';
import { ThemeRegistry } from '../theme/ThemeRegistry';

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
          <AuthProvider>
            <BottomNavProvider>{children}</BottomNavProvider>
          </AuthProvider>
        </NotificationProvider>
      </ThemeRegistry>
    </QueryClientProvider>
  );
}
