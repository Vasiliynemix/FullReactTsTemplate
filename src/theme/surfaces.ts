import type { Theme } from '@mui/material/styles';

/**
 * Единый цвет поверхности шапки и сайдбара (они всегда одинаковые).
 * Светлая тема — чуть светлее primary; тёмная — тёмный индиго-бар (там primary
 * светлый, осветлять нельзя). На этой поверхности текст/иконки белые.
 */
export const appBarSurface = (theme: Theme) => ({
  backgroundColor:
    'color-mix(in srgb, var(--mui-palette-primary-main) 86%, #fff)',
  ...theme.applyStyles('dark', {
    backgroundColor:
      'color-mix(in srgb, var(--mui-palette-primary-main) 22%, var(--mui-palette-background-paper))',
  }),
});
