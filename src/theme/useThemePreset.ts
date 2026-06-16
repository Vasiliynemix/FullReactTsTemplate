import { useContext } from 'react';

import { ThemePresetContext } from './themePresetContext';

/** Доступ к выбранному пресету темы (внутри <ThemePresetProvider>). */
export function useThemePreset() {
  const ctx = useContext(ThemePresetContext);
  if (!ctx) {
    throw new Error('useThemePreset должен быть внутри <ThemePresetProvider>');
  }
  return ctx;
}
