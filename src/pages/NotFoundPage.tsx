import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router';

export function NotFoundPage() {
  return (
    <Stack spacing={2} sx={{ alignItems: 'flex-start', py: 6 }}>
      <Typography variant="h1" sx={{ fontSize: '3rem', fontWeight: 800 }}>
        404
      </Typography>
      <Typography color="text.secondary">Страница не найдена.</Typography>
      <Button component={RouterLink} to="/" variant="contained">
        На главную
      </Button>
    </Stack>
  );
}
