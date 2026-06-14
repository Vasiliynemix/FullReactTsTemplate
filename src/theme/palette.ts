import type { PaletteOptions } from '@mui/material/styles';

export const lightPalette: PaletteOptions = {
  // Цвета стека (светлая тема). Указываем только `main` — остальные оттенки
  // MUI рассчитает сам. `secondary` — акцентный («focus») цвет.
  primary: { main: '#2B2A4C' },
  secondary: { main: '#EEA78B' },
  background: {
    default: '#f6f7f9',
    paper: '#ffffff',
  },
  text: {
    primary: '#1a1d21',
    secondary: '#5f6571',
  },
  // Разделители в акцентном (focus) цвете.
  divider: '#EEA78B',
};

export const darkPalette: PaletteOptions = {
  // Те же цвета, подстроенные под тёмную тему: primary — светлее-индиговая
  // версия #2B2A4C (тёмный был бы не виден), акцент-peach тот же, фон чуть
  // подкрашен в индиго, разделители — приглушённый акцент.
  primary: { main: '#8B89C9' },
  secondary: { main: '#EEA78B' },
  background: {
    default: '#15131f',
    paper: '#1e1b2e',
  },
  text: {
    primary: '#e7e5f2',
    secondary: '#a6a2be',
  },
  divider: 'rgba(238, 167, 139, 0.3)',
};
