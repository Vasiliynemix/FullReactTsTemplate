import { type ReactNode, useMemo } from 'react';

import { useLocalStorageState } from '../hooks/useLocalStorageState';
import { DEFAULT_RADIUS_ID, getRadius } from './radius';
import { RadiusContext, type RadiusContextValue } from './radiusContext';

/** Хранит выбранное скругление в localStorage и отдаёт его приложению. */
export function RadiusProvider({ children }: { children: ReactNode }) {
  const [radiusId, setRadiusId] = useLocalStorageState<string>(
    'theme:radius',
    DEFAULT_RADIUS_ID,
  );

  const value = useMemo<RadiusContextValue>(
    () => ({ radiusId, setRadiusId, radius: getRadius(radiusId) }),
    [radiusId, setRadiusId],
  );

  return (
    <RadiusContext.Provider value={value}>{children}</RadiusContext.Provider>
  );
}
