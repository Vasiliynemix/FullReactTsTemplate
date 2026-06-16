import { createContext } from 'react';

export interface MotionContextValue {
  /** Включены ли анимации/переходы во всём приложении. */
  animations: boolean;
  setAnimations: (value: boolean) => void;
}

export const MotionContext = createContext<MotionContextValue | null>(null);
