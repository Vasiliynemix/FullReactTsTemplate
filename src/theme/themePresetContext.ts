import { createContext } from 'react';

import type { ThemePreset } from './presets';

export interface ThemePresetContextValue {
  /** Текущий выбранный пресет (объект). */
  preset: ThemePreset;
  presetId: string;
  setPresetId: (id: string) => void;
}

export const ThemePresetContext = createContext<ThemePresetContextValue | null>(
  null,
);
