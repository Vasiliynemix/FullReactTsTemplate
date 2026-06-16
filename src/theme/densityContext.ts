import { createContext } from 'react';

import type { DensityOption } from './density';

export interface DensityContextValue {
  densityId: string;
  setDensityId: (id: string) => void;
  density: DensityOption;
}

export const DensityContext = createContext<DensityContextValue | null>(null);
