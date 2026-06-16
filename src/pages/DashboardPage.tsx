import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';

import { useAuth } from '../features/auth/useAuth';

export function DashboardPage() {
  // user берётся из общего кэша React Query (запрос /auth/me один на всё
  // приложение) — повторного запроса здесь не будет.
  const { user } = useAuth();

  return (
    <Box>
      <Typography variant="h1" sx={{ fontSize: '2rem', mb: 1 }}>
        Dashboard
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        ID пользователя: {user?.id ?? '—'}
      </Typography>
      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            md: 'repeat(3, 1fr)',
          },
        }}
      >
        {['Пользователи', 'Заказы', 'Выручка'].map(title => (
          <Card key={title}>
            <CardContent>
              <Typography color="text.secondary" variant="body2">
                {title}
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                —
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>
    </Box>
  );
}
