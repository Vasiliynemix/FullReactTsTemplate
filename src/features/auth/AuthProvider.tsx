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
  register as registerApi,
  type RegisterRequest,
  resumeSession,
} from './api';
import {
  AuthContext,
  type AuthContextValue,
  type AuthStatus,
} from './authContext';
import type { RememberedSession } from './rememberedSessions';
import { activeEmail, rememberedSessions } from './rememberedSessions';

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
      // Запоминаем сессию для быстрого входа («вернуться как …»).
      const refresh = tokenStore.getRefresh();
      if (refresh) rememberedSessions.save(data.email, refresh);
      activeEmail.set(data.email);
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

  // Быстрый вход по запомненной сессии: меняем refresh-токен на свежую пару.
  const resume = useCallback(
    async (session: RememberedSession) => {
      try {
        const pair = await resumeSession(session.refreshToken);
        // refresh ротируется — сохраняем новый токен.
        rememberedSessions.save(session.email, pair.refresh_token);
        activeEmail.set(session.email);
        setHasToken(true);
        await queryClient.invalidateQueries({ queryKey: ME_KEY });
      } catch (error) {
        // Токен протух/отозван — забываем сессию, чтобы кнопка не висела мёртвой.
        rememberedSessions.remove(session.email);
        throw error;
      }
    },
    [queryClient],
  );

  // Мягкий выход: чистим локальные токены, но НЕ отзываем сессию на бэке —
  // иначе сохранённый refresh-токен сразу станет недействительным и быстрый
  // вход не сработает. Перед выходом обновляем запомненный токен на актуальный.
  const logout = useCallback(async () => {
    const refresh = tokenStore.getRefresh();
    const email = activeEmail.get();
    if (email && refresh) rememberedSessions.save(email, refresh);
    tokenStore.clear();
    activeEmail.clear();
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
    () => ({
      user: meQuery.data ?? null,
      status,
      login,
      register,
      logout,
      resume,
    }),
    [meQuery.data, status, login, register, logout, resume],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
