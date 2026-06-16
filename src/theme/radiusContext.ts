import { createContext } from 'react';

import type { RadiusOption } from './radius';

export interface RadiusContextValue {
  radiusId: string;
  setRadiusId: (id: string) => void;
  radius: RadiusOption;
}

export const RadiusContext = createContext<RadiusContextValue | null>(null);
