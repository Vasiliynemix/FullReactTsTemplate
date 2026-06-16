import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { useAuth } from '../features/auth/useAuth';

export function AdminPage() {
  const { user } = useAuth();

  return (
    <Stack spacing={3}>
      <Typography variant="h1" sx={{ fontSize: '2rem' }}>
        Админка
      </Typography>
      <Card>
        <CardContent>
          <Stack spacing={1.5} sx={{ alignItems: 'flex-start' }}>
            <Typography color="text.secondary">
              Доступно ролям <b>manager</b> и выше.
            </Typography>
            <Typography color="text.secondary">
              ID пользователя: {user?.id ?? '—'}
            </Typography>
            <Chip
              label={`Ваша роль: ${user?.role ?? '—'}`}
              color="secondary"
              variant="outlined"
            />
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}
