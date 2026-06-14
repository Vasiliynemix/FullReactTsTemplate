import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import { Navigate, Outlet } from 'react-router';

import { useAuth } from '../../features/auth/useAuth';
import { Logo } from '../ui/Logo';

/** Каркас публичных страниц (логин/регистрация): центрированная карточка. */
export function AuthLayout() {
  const { status } = useAuth();

  if (status === 'loading') {
    return (
      <Box sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }
  // Уже вошёл — на странице логина делать нечего.
  if (status === 'authenticated') return <Navigate to="/" replace />;

  return (
    <Box
      sx={{
        minHeight: '100dvh',
        display: 'grid',
        placeItems: 'center',
        bgcolor: 'background.default',
        p: 2,
      }}
    >
      <Card sx={{ width: '100%', maxWidth: 400 }}>
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Stack spacing={3}>
            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
              <Logo />
            </Box>
            <Outlet />
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}
