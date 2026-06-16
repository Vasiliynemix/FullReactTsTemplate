import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import TravelExploreRoundedIcon from '@mui/icons-material/TravelExploreRounded';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link as RouterLink, useNavigate } from 'react-router';

/**
 * Страница 404: по центру доступной области, с градиентным числом и иконкой.
 * Градиент через CSS-переменные палитры — корректно меняется со светлой/тёмной.
 */
export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        flex: 1,
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        py: 6,
      }}
    >
      {/* Иконка в мягком круге акцентного цвета. */}
      <Box
        sx={{
          width: 96,
          height: 96,
          borderRadius: '50%',
          display: 'grid',
          placeItems: 'center',
          mb: 2,
          color: 'primary.main',
          bgcolor:
            'color-mix(in srgb, var(--mui-palette-primary-main) 14%, transparent)',
        }}
      >
        <TravelExploreRoundedIcon sx={{ fontSize: 48 }} />
      </Box>

      {/* Градиентное «404». */}
      <Typography
        sx={{
          fontSize: { xs: '4.5rem', sm: '6rem' },
          fontWeight: 900,
          lineHeight: 1,
          letterSpacing: -2,
          background:
            'linear-gradient(135deg, var(--mui-palette-primary-main), var(--mui-palette-secondary-main))',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}
      >
        404
      </Typography>

      <Typography variant="h5" sx={{ fontWeight: 700, mt: 1 }}>
        Страница не найдена
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 1, maxWidth: 420 }}>
        Возможно, ссылка устарела или страница была перемещена. Проверьте адрес
        или вернитесь назад.
      </Typography>

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        sx={{ mt: 4, width: { xs: '100%', sm: 'auto' } }}
      >
        <Button
          variant="contained"
          size="large"
          component={RouterLink}
          to="/"
          startIcon={<HomeRoundedIcon />}
        >
          На главную
        </Button>
        <Button
          variant="outlined"
          size="large"
          onClick={() => navigate(-1)}
          startIcon={<ArrowBackIcon />}
        >
          Назад
        </Button>
      </Stack>
    </Box>
  );
}
