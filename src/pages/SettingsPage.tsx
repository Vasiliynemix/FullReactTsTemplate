import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { ThemeToggle } from '../components/ui/ThemeToggle';

export function SettingsPage() {
  return (
    <Stack spacing={3}>
      <Typography variant="h1" sx={{ fontSize: '2rem' }}>
        Настройки
      </Typography>
      <Card>
        <CardContent>
          <Stack
            direction="row"
            spacing={2}
            sx={{ alignItems: 'center', justifyContent: 'space-between' }}
          >
            <div>
              <Typography variant="h3">Тема</Typography>
              <Typography variant="body2" color="text.secondary">
                Светлая / тёмная
              </Typography>
            </div>
            <ThemeToggle />
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}
