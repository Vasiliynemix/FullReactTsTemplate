import { useContext } from 'react';

import { RadiusContext } from './radiusContext';

/** Доступ к выбранному скруглению (внутри <RadiusProvider>). */
export function useRadius() {
  const ctx = useContext(RadiusContext);
  if (!ctx) {
    throw new Error('useRadius должен быть внутри <RadiusProvider>');
  }
  return ctx;
}
