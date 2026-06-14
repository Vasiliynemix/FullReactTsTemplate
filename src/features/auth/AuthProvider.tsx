import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { useNotify } from '../../components/feedback/useNotify';
import { onAuthLogout } from '../../lib/api/client';
import { tokenStore } from '../../lib/api/tokenStore';
import {
  fetchCurrentUser,
  login as loginApi,
  type LoginRequest,
  logout as logoutApi,
  register as registerApi,
  type RegisterRequest,
} from './api';
import {
  AuthContext,
  type AuthContextValue,
  type AuthStatus,
} from './authContext';

const ME_KEY = ['auth', 'me'] as const;

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const notify = useNotify();
  // Наличие токена держим в состоянии, чтобы реактивно включать/выключать
  // запрос /me и пересчитывать статус.
  const [hasToken, setHasToken] = useState(() =>
    Boolean(tokenStore.getAccess()),
  );

  const meQuery = useQuery({
    queryKey: ME_KEY,
    queryFn: fetchCurrentUser,
    enabled: hasToken,
    retry: false,
    staleTime: 5 * 60_000,
  });

  // Клиент сообщает о неудачном рефреше (сессия истекла) — реагируем.
  useEffect(
    () =>
      onAuthLogout(() => {
        setHasToken(false);
        queryClient.removeQueries({ queryKey: ME_KEY });
        notify('Сессия истекла, войдите снова', { severity: 'warning' });
      }),
    [queryClient, notify],
  );

  const login = useCallback(
    async (data: LoginRequest) => {
      await loginApi(data);
      setHasToken(true);
      await queryClient.invalidateQueries({ queryKey: ME_KEY });
    },
    [queryClient],
  );

  const register = useCallback(
    async (data: RegisterRequest) => {
      await registerApi(data);
      // Регистрация не логинит — сразу входим теми же данными.
      await login({ email: data.email, password: data.password });
    },
    [login],
  );

  const logout = useCallback(async () => {
    await logoutApi();
    setHasToken(false);
    queryClient.clear();
  }, [queryClient]);

  const status: AuthStatus = !hasToken
    ? 'unauthenticated'
    : meQuery.isError
      ? 'unauthenticated'
      : meQuery.data
        ? 'authenticated'
        : 'loading';

  const value = useMemo<AuthContextValue>(
    () => ({ user: meQuery.data ?? null, status, login, register, logout }),
    [meQuery.data, status, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
