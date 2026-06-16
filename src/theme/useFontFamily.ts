import { useContext } from 'react';

import { FontContext } from './fontContext';

/** Доступ к выбранному шрифту (внутри <FontProvider>). */
export function useFontFamily() {
  const ctx = useContext(FontContext);
  if (!ctx) {
    throw new Error('useFontFamily должен быть внутри <FontProvider>');
  }
  return ctx;
}
