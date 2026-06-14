import { createTheme } from '@mui/material/styles';

import { components } from './components';
import { darkPalette, lightPalette } from './palette';
import { shape, spacing } from './shape';
import { typography } from './typography';

// Единый экземпляр темы со встроенными светлой и тёмной color scheme.
// `cssVariables` заставляет MUI генерировать CSS-переменные и переключать схемы
// через класс на <html> (без перерисовки React), которым управляет `useColorScheme`.
export const theme = createTheme({
  cssVariables: {
    colorSchemeSelector: 'class',
  },
  colorSchemes: {
    light: { palette: lightPalette },
    dark: { palette: darkPalette },
  },
  typography,
  shape,
  spacing,
  components,
  layout: {
    drawerWidth: 260,
    drawerWidthCollapsed: 72,
  },
});

export type AppTheme = typeof theme;
