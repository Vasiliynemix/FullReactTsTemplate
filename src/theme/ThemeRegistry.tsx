import CssBaseline from '@mui/material/CssBaseline';
import InitColorSchemeScript from '@mui/material/InitColorSchemeScript';
import { ThemeProvider } from '@mui/material/styles';
import type { ReactNode } from 'react';

import { theme } from './index';

/**
 * Оборачивает приложение в тему MUI, применяет CSS baseline (сбросы стилей) и
 * инициализатор color-scheme без мерцания. Монтируйте один раз рядом с корнем.
 */
export function ThemeRegistry({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider theme={theme} defaultMode="system">
      {/* Устанавливает класс color-scheme до отрисовки, чтобы избежать мерцания light/dark. */}
      <InitColorSchemeScript attribute="class" defaultMode="system" />
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}
