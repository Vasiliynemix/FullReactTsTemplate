import { useEffect, useRef } from 'react';
import { Navigate, Outlet } from 'react-router';

import { type Role, roleAtLeast } from '../../features/auth/roles';
import { useAuth } from '../../features/auth/useAuth';
import { useNotify } from '../feedback/useNotify';

/**
 * Пускает только пользователей с ролью не ниже `minRole`. Используется внутри
 * <RequireAuth>, поэтому user уже гарантированно есть. При нехватке прав —
 * уведомление и редирект на главную.
 */
export function RequireRole({ minRole }: { minRole: Role }) {
  const { user } = useAuth();
  const notify = useNotify();
  const allowed = !!user && roleAtLeast(user.role, minRole);
  // Защита от двойного вызова эффекта в StrictMode (dev).
  const notifiedRef = useRef(false);

  useEffect(() => {
    if (!allowed && !notifiedRef.current) {
      notifiedRef.current = true;
      notify('Недостаточно прав для этой страницы', { severity: 'error' });
    }
  }, [allowed, notify]);

  if (!allowed) return <Navigate to="/" replace />;
  return <Outlet />;
}
