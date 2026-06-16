import type { ThemeOptions } from '@mui/material/styles';

// Базовый шрифт по умолчанию (если тема/настройка не задали свой).
export const baseFontFamily = [
  '"Inter"',
  'system-ui',
  '-apple-system',
  '"Segoe UI"',
  'Roboto',
  'Helvetica',
  'Arial',
  'sans-serif',
].join(',');

export const typography: ThemeOptions['typography'] = {
  fontFamily: baseFontFamily,
  h1: { fontSize: '2.5rem', fontWeight: 700, lineHeight: 1.2 },
  h2: { fontSize: '2rem', fontWeight: 700, lineHeight: 1.25 },
  h3: { fontSize: '1.5rem', fontWeight: 600 },
  button: { textTransform: 'none', fontWeight: 600 },
};
