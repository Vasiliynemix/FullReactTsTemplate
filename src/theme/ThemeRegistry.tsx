import CssBaseline from '@mui/material/CssBaseline';
import GlobalStyles from '@mui/material/GlobalStyles';
import InitColorSchemeScript from '@mui/material/InitColorSchemeScript';
import { ThemeProvider } from '@mui/material/styles';
import { type ReactNode, useMemo } from 'react';

import { DensityProvider } from './DensityProvider';
import { FontProvider } from './FontProvider';
import { buildTheme } from './index';
import { MotionProvider } from './MotionProvider';
import { RadiusProvider } from './RadiusProvider';
import { ThemePresetProvider } from './ThemePresetProvider';
import { useDensity } from './useDensity';
import { useFontFamily } from './useFontFamily';
import { useMotion } from './useMotion';
import { useRadius } from './useRadius';
import { useThemePreset } from './useThemePreset';

// При выключенных анимациях глушим ВСЕ переходы/анимации/плавный скролл глобально
// (тема, слайды плашек, ripple, hover — всё мгновенно).
const NO_MOTION_STYLES = {
  '*, *::before, *::after': {
    transitionDuration: '0ms !important',
    transitionDelay: '0ms !important',
    animationDuration: '0ms !important',
    animationDelay: '0ms !important',
    scrollBehavior: 'auto !important',
  },
} as const;

/**
 * Тема MUI приложения. Провайдеры (все в localStorage, перекрывают тему): пресет,
 * шрифт, плотность, скругление, анимации. Внутри — сборка темы + светлый/тёмный
 * режим без мерцания. Монтируйте один раз рядом с корнем.
 */
export function ThemeRegistry({ children }: { children: ReactNode }) {
  return (
    <ThemePresetProvider>
      <FontProvider>
        <DensityProvider>
          <RadiusProvider>
            <MotionProvider>
              <ThemedApp>{children}</ThemedApp>
            </MotionProvider>
          </RadiusProvider>
        </DensityProvider>
      </FontProvider>
    </ThemePresetProvider>
  );
}

function ThemedApp({ children }: { children: ReactNode }) {
  const { preset } = useThemePreset();
  const { fontStack } = useFontFamily();
  const { density } = useDensity();
  const { radius } = useRadius();
  const { animations } = useMotion();
  // Пересобираем тему при смене пресета / шрифта / плотности / скругления.
  const theme = useMemo(
    () =>
      buildTheme(preset, {
        fontFamily: fontStack,
        spacing: density.spacing,
        fontSize: density.fontSize,
        borderRadius: radius.radius,
      }),
    [preset, fontStack, density, radius],
  );

  return (
    <ThemeProvider theme={theme} defaultMode="system">
      {/* Класс color-scheme до отрисовки — без мерцания light/dark. */}
      <InitColorSchemeScript attribute="class" defaultMode="system" />
      <CssBaseline />
      {!animations && <GlobalStyles styles={NO_MOTION_STYLES} />}
      {children}
    </ThemeProvider>
  );
}
