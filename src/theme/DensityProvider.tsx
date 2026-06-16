import { type ReactNode, useMemo } from 'react';

import { useLocalStorageState } from '../hooks/useLocalStorageState';
import { DEFAULT_DENSITY_ID, getDensity } from './density';
import { DensityContext, type DensityContextValue } from './densityContext';

/** Хранит выбранную плотность в localStorage и отдаёт её приложению. */
export function DensityProvider({ children }: { children: ReactNode }) {
  const [densityId, setDensityId] = useLocalStorageState<string>(
    'theme:density',
    DEFAULT_DENSITY_ID,
  );

  const value = useMemo<DensityContextValue>(
    () => ({ densityId, setDensityId, density: getDensity(densityId) }),
    [densityId, setDensityId],
  );

  return (
    <DensityContext.Provider value={value}>{children}</DensityContext.Provider>
  );
}
