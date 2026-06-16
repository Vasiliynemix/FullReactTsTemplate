import { type ReactNode, useMemo } from 'react';

import { useLocalStorageState } from '../hooks/useLocalStorageState';
import { DEFAULT_PRESET_ID, getPreset } from './presets';
import {
  ThemePresetContext,
  type ThemePresetContextValue,
} from './themePresetContext';

/**
 * Хранит выбранный пресет темы в localStorage и отдаёт его приложению.
 * Светлый/тёмный режим внутри пресета — отдельно, через useColorScheme.
 */
export function ThemePresetProvider({ children }: { children: ReactNode }) {
  const [presetId, setPresetId] = useLocalStorageState<string>(
    'theme:preset',
    DEFAULT_PRESET_ID,
  );

  const value = useMemo<ThemePresetContextValue>(
    () => ({ preset: getPreset(presetId), presetId, setPresetId }),
    [presetId, setPresetId],
  );

  return (
    <ThemePresetContext.Provider value={value}>
      {children}
    </ThemePresetContext.Provider>
  );
}
