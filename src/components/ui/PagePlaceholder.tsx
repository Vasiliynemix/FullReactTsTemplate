import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

interface PagePlaceholderProps {
  title: string;
  subtitle?: string;
  icon: ReactNode;
  heading: string;
  description: string;
  /** Доп. контент под описанием (кнопки и т.п.). */
  children?: ReactNode;
}

/**
 * Единый каркас страницы-заготовки: заголовок раздела + карточка с иконкой в
 * акцентном круге, подзаголовком и описанием. Чтобы новые разделы выглядели
 * одинаково, пока нет реальной начинки.
 */
export function PagePlaceholder({
  title,
  subtitle,
  icon,
  heading,
  description,
  children,
}: PagePlaceholderProps) {
  return (
    <Stack spacing={3}>
      <Box>
        <Typography
          variant="h1"
          sx={{ fontSize: { xs: '1.4rem', sm: '2rem' } }}
        >
          {title}
        </Typography>
        {subtitle && (
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            {subtitle}
          </Typography>
        )}
      </Box>

      <Card>
        <CardContent>
          <Stack
            spacing={2}
            sx={{ alignItems: 'center', textAlign: 'center', py: 5 }}
          >
            <Box
              sx={{
                width: 88,
                height: 88,
                borderRadius: '50%',
                display: 'grid',
                placeItems: 'center',
                color: 'primary.main',
                bgcolor:
                  'color-mix(in srgb, var(--mui-palette-primary-main) 14%, transparent)',
              }}
            >
              {icon}
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              {heading}
            </Typography>
            <Typography color="text.secondary" sx={{ maxWidth: 460 }}>
              {description}
            </Typography>
            {children}
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}
