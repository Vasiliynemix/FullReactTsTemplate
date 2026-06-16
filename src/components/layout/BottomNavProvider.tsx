import { type ReactNode, useMemo } from 'react';

import { useLocalStorageState } from '../../hooks/useLocalStorageState';
import { BottomNavContext } from './bottomNavContext';
import { defaultNavOrder } from './navConfig';

/**
 * Хранит личную настройку «нижнее меню на мобилках» и порядок пунктов. Через
 * контекст (а не просто useLocalStorageState в каждом месте), чтобы изменения в
 * настройках реактивно влияли на раскладку. По умолчанию нижнее меню включено;
 * доступность по роли решает вызывающий код.
 */
export function BottomNavProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useLocalStorageState<boolean>(
    'nav:mobile-bottom',
    true,
  );
  const [order, setOrder] = useLocalStorageState<string[]>(
    'nav:order',
    defaultNavOrder,
  );
  const value = useMemo(
    () => ({ enabled, setEnabled, order, setOrder }),
    [enabled, setEnabled, order, setOrder],
  );
  return (
    <BottomNavContext.Provider value={value}>
      {children}
    </BottomNavContext.Provider>
  );
}
