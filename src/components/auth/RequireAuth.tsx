import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { useEffect, useRef } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';

import { Role, roleAtLeast } from '../../features/auth/roles';
import { useAuth } from '../../features/auth/useAuth';
import { useNotify } from '../feedback/useNotify';

// Минимальная роль для доступа КО ВСЕМУ приложению. Кто ниже — выкидываем.
const APP_MIN_ROLE = Role.MANAGER;

/** Полноэкранный лоадер на время проверки сессии. */
function ScreenLoader() {
  return (
    <Box
      sx={{
        minHeight: '100dvh',
        display: 'grid',
        placeItems: 'center',
        bgcolor: 'background.default',
      }}
    >
      <CircularProgress />
    </Box>
  );
}

/**
 * Пускает только аутентифицированных с ролью не ниже APP_MIN_ROLE.
 * Нет сессии → редирект на /login. Роль ниже — мгновенный логаут с уведомлением
 * (доступа нет ни к одному маршруту).
 */
export function RequireAuth() {
  const { status, user, logout } = useAuth();
  const notify = useNotify();
  const location = useLocation();
  const kickedRef = useRef(false);

  const insufficient =
    status === 'authenticated' &&
    !!user &&
    !roleAtLeast(user.role, APP_MIN_ROLE);

  useEffect(() => {
    if (insufficient) {
      if (!kickedRef.current) {
        kickedRef.current = true;
        notify('Недостаточно прав', { severity: 'error' });
        void logout();
      }
    } else {
      kickedRef.current = false;
    }
  }, [insufficient, logout, notify]);

  if (status === 'loading') return <ScreenLoader />;
  // Роль ниже минимальной — ждём завершения логаута (станет unauthenticated).
  if (insufficient) return <ScreenLoader />;
  if (status === 'unauthenticated') {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}
