import { createTheme } from '@mui/material/styles';

import { components, scrollbarStyleOverrides } from './components';
import { type ThemePreset, themePresets } from './presets';
import { spacing as baseSpacing } from './shape';
import { baseFontFamily, typography } from './typography';

/** Опции сборки темы — отдельные настройки, перекрывающие тему. */
export interface BuildThemeOptions {
  /** Шрифт (перекрывает шрифт темы). */
  fontFamily?: string | null;
  /** Базовая единица отступа (плотность). */
  spacing?: number;
  /** Базовый размер шрифта, px (плотность). */
  fontSize?: number;
  /** Скругление углов (перекрывает скругление темы). */
  borderRadius?: number;
}

/**
 * Собирает полноценную тему MUI из пресета: светлая + тёмная color scheme,
 * скругление, шрифт, «характер» (vibe), фон-градиент + отдельные настройки
 * (шрифт/плотность) поверх. `cssVariables` генерирует CSS-переменные и
 * переключает схему классом на <html>.
 */
export function buildTheme(preset: ThemePreset, opts: BuildThemeOptions = {}) {
  // Шрифт: настройка → шрифт темы → базовый.
  const fontFamily = opts.fontFamily || preset.fontFamily || baseFontFamily;
  return createTheme({
    cssVariables: {
      colorSchemeSelector: 'class',
    },
    colorSchemes: {
      light: { palette: preset.light },
      dark: { palette: preset.dark },
    },
    typography: {
      ...typography,
      fontFamily,
      ...(opts.fontSize ? { fontSize: opts.fontSize } : {}),
      button: {
        textTransform: preset.buttonUppercase ? 'uppercase' : 'none',
        fontWeight: preset.buttonWeight ?? 600,
        ...(preset.buttonUppercase ? { letterSpacing: '0.04em' } : {}),
      },
    },
    shape: { borderRadius: opts.borderRadius ?? preset.borderRadius },
    spacing: opts.spacing ?? baseSpacing,
    components: {
      ...components,
      // Переопределяем базовый MuiCssBaseline: скроллбар + фон-градиент пресета
      // (scheme-aware через applyStyles). Без градиента — обычный фон палитры.
      MuiCssBaseline: {
        styleOverrides: theme => ({
          ...scrollbarStyleOverrides,
          body: {
            background:
              preset.bgGradientLight ?? 'var(--mui-palette-background-default)',
            ...theme.applyStyles('dark', {
              background:
                preset.bgGradientDark ??
                'var(--mui-palette-background-default)',
            }),
          },
        }),
      },
    },
    layout: {
      drawerWidth: 260,
      drawerWidthCollapsed: 72,
    },
    vibe: {
      // Pill-кнопки остаются pill; иначе следуют за настройкой скругления/темой.
      buttonRadius:
        preset.buttonRadius ?? opts.borderRadius ?? preset.borderRadius,
      buttonWeight: preset.buttonWeight ?? 600,
      cardBorder: preset.cardBorder ?? 'accent',
    },
  });
}

// Тема по умолчанию (первый пресет) — fallback вне провайдера.
export const theme = buildTheme(themePresets[0]);

export type AppTheme = ReturnType<typeof buildTheme>;
