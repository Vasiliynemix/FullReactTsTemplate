import DarkModeIcon from '@mui/icons-material/DarkModeRounded';
import LightModeIcon from '@mui/icons-material/LightModeRounded';
import Box from '@mui/material/Box';

import { useColorMode } from '../../theme/useColorMode';

const WIDTH = 44;
const HEIGHT = 24;
const PADDING = 3;
const THUMB = HEIGHT - PADDING * 2;
const SHIFT = WIDTH - THUMB - PADDING * 2;

const iconBase = {
  position: 'absolute',
  fontSize: 12,
  transition: 'opacity .3s ease, transform .35s ease',
};

/**
 * iOS-style переключатель темы (только light/dark). Бегунок скользит, а иконка
 * солнца/луны сменяется анимированно — crossfade с поворотом и масштабом.
 */
export function ThemeToggle() {
  const { resolvedMode, toggle } = useColorMode();
  const isDark = resolvedMode === 'dark';

  return (
    <Box
      role="switch"
      aria-checked={isDark}
      aria-label="Переключить тему"
      tabIndex={0}
      onClick={toggle}
      onKeyDown={event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          toggle();
        }
      }}
      sx={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        flexShrink: 0,
        width: WIDTH,
        height: HEIGHT,
        p: `${PADDING}px`,
        borderRadius: HEIGHT,
        cursor: 'pointer',
        // День — приглушённый нейтральный трек (полупрозрачный currentColor,
        // подстраивается под фон); ночь — акцентный primary.
        bgcolor: isDark
          ? 'primary.main'
          : 'color-mix(in srgb, currentColor 25%, transparent)',
        transition: 'background-color .35s ease',
        '&:focus-visible': {
          outline: '2px solid #fff',
          outlineOffset: 2,
        },
      }}
    >
      <Box
        sx={{
          position: 'relative',
          display: 'grid',
          placeItems: 'center',
          width: THUMB,
          height: THUMB,
          borderRadius: '50%',
          backgroundColor: '#fff',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.4)',
          transform: isDark ? `translateX(${SHIFT}px)` : 'translateX(0)',
          transition: 'transform .35s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        <LightModeIcon
          sx={{
            ...iconBase,
            color: '#f59e0b',
            opacity: isDark ? 0 : 1,
            transform: isDark
              ? 'rotate(-90deg) scale(0)'
              : 'rotate(0) scale(1)',
          }}
        />
        <DarkModeIcon
          sx={{
            ...iconBase,
            color: '#5c5b8a',
            opacity: isDark ? 1 : 0,
            transform: isDark ? 'rotate(0) scale(1)' : 'rotate(90deg) scale(0)',
          }}
        />
      </Box>
    </Box>
  );
}
