import { type ReactNode, useMemo } from 'react';

import { useLocalStorageState } from '../hooks/useLocalStorageState';
import { MotionContext, type MotionContextValue } from './motionContext';

// По умолчанию уважаем системную настройку «уменьшить движение».
function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    !!window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Хранит выбор «анимации вкл/выкл» в localStorage. Дефолт — из
 * prefers-reduced-motion; пользователь может переопределить вручную.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  const [animations, setAnimations] = useLocalStorageState<boolean>(
    'theme:animations',
    !prefersReducedMotion(),
  );

  const value = useMemo<MotionContextValue>(
    () => ({ animations, setAnimations }),
    [animations, setAnimations],
  );

  return (
    <MotionContext.Provider value={value}>{children}</MotionContext.Provider>
  );
}
