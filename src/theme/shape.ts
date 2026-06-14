import type { ThemeOptions } from '@mui/material/styles';

export const shape: ThemeOptions['shape'] = {
  borderRadius: 10,
};

// Базовая единица отступа в px. Используйте кратные значения через хелпер
// `spacing()` или сокращение `sx`: `sx={{ p: 2 }}` === 16px.
export const spacing = 8;
