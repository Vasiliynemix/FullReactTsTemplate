import { createContext } from 'react';

export interface FontContextValue {
  fontId: string;
  setFontId: (id: string) => void;
  /** Стек выбранного шрифта или null, если выбрано «как в теме». */
  fontStack: string | null;
}

export const FontContext = createContext<FontContextValue | null>(null);
