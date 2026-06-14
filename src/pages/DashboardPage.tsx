import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';

export function DashboardPage() {
  return (
    <Box>
      <Typography variant="h1" sx={{ fontSize: '2rem', mb: 3 }}>
        Dashboard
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
