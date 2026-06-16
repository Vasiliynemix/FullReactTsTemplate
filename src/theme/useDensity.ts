import { useContext } from 'react';

import { DensityContext } from './densityContext';

/** Доступ к выбранной плотности (внутри <DensityProvider>). */
export function useDensity() {
  const ctx = useContext(DensityContext);
  if (!ctx) {
    throw new Error('useDensity должен быть внутри <DensityProvider>');
  }
  return ctx;
}
