import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { Navigate, Outlet, useLocation } from 'react-router';

import { useAuth } from '../../features/auth/useAuth';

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
 * Пускает только аутентифицированных. Пока проверяется /me — лоадер; если нет
 * сессии — редирект на /login (с запоминанием исходного пути).
 */
export function RequireAuth() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <ScreenLoader />;
  if (status === 'unauthenticated') {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}
