import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useEffect, useRef, useState } from 'react';

import { useThemePreset } from '../../theme/useThemePreset';
import { ThemePresetPicker } from './ThemePresetPicker';

/**
 * Сворачиваемая секция выбора темы (аккордеон). При входе ненадолго раскрывается,
 * затем сам сворачивается — подсказка, что блок можно открыть. В шапке —
 * мини-карточка активной темы, поэтому в свёрнутом виде видно, что выбрано.
 */
export function AppearanceSection() {
  const { preset } = useThemePreset();
  const [primary, secondary] = preset.preview;

  // Сначала раскрыт, потом авто-сворачивается (если пользователь не трогал).
  const [expanded, setExpanded] = useState(true);
  const touched = useRef(false);
  useEffect(() => {
    const id = setTimeout(() => {
      if (!touched.current) setExpanded(false);
    }, 900);
    return () => clearTimeout(id);
  }, []);

  return (
    <Accordion
      expanded={expanded}
      onChange={(_, value) => {
        touched.current = true;
        setExpanded(value);
      }}
      disableGutters
      elevation={0}
      sx={{
        border: 1,
        borderColor: 'divider',
        borderRadius: 1,
        '&:before': { display: 'none' },
        backgroundImage: 'none',
      }}
    >
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Stack
          direction="row"
          sx={{ alignItems: 'center', gap: 1.5, flexGrow: 1, minWidth: 0 }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="h3"
              sx={{ fontSize: { xs: '1.1rem', sm: '1.5rem' } }}
            >
              Оформление
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ display: { xs: 'none', sm: 'block' } }}
            >
              Тема приложения
            </Typography>
          </Box>

          {/* Мини-карточка текущей темы (видна и в свёрнутом виде). */}
          <Stack
            direction="row"
            sx={{
              ml: 'auto',
              alignItems: 'center',
              gap: 1,
              pr: 1,
              minWidth: 0,
            }}
          >
            <Box
              sx={{
                width: 44,
                height: 26,
                borderRadius: 1,
                flexShrink: 0,
                background: `linear-gradient(135deg, ${primary} 0%, ${primary} 55%, ${secondary} 55%, ${secondary} 100%)`,
              }}
            />
            {/* minWidth:0 — иначе noWrap-текст не ужимается и обрезается криво. */}
            <Typography
              variant="body2"
              sx={{
                fontWeight: 600,
                minWidth: 0,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
              noWrap
            >
              {preset.name}
            </Typography>
          </Stack>
        </Stack>
      </AccordionSummary>
      <AccordionDetails>
        <ThemePresetPicker />
      </AccordionDetails>
    </Accordion>
  );
}
