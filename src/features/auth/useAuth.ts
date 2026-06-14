import { useContext } from 'react';

import { AuthContext, type AuthContextValue } from './authContext';

/** Доступ к состоянию аутентификации. Внутри <AuthProvider>. */
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth должен использоваться внутри <AuthProvider>');
  }
  return ctx;
}
