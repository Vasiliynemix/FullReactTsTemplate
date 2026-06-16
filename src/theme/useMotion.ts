import { useContext } from 'react';

import { MotionContext } from './motionContext';

/** Доступ к настройке анимаций (внутри <MotionProvider>). */
export function useMotion() {
  const ctx = useContext(MotionContext);
  if (!ctx) {
    throw new Error('useMotion должен быть внутри <MotionProvider>');
  }
  return ctx;
}
