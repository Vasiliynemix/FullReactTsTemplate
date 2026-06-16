import { createContext, useContext } from 'react';

export interface BottomNavValue {
  /** Включено ли нижнее меню на мобилках (личная настройка). */
  enabled: boolean;
  setEnabled: (value: boolean) => void;
  /** Пользовательский порядок пунктов меню (массив `to`). */
  order: string[];
  setOrder: (value: string[]) => void;
}

export const BottomNavContext = createContext<BottomNavValue | null>(null);

export function useBottomNav(): BottomNavValue {
  const ctx = useContext(BottomNavContext);
  if (!ctx) {
    throw new Error(
      'useBottomNav должен использоваться внутри <BottomNavProvider>',
    );
  }
  return ctx;
}
