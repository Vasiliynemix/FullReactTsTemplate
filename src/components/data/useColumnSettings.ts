import { useMemo } from 'react';

import { useLocalStorageState } from '../../hooks/useLocalStorageState';
import type { Column } from './ResourceList';

interface ColumnSettings {
  /** Порядок колонок по key (пусто — порядок по умолчанию). */
  order: string[];
  /** Скрытые колонки по key. */
  hidden: string[];
}

/**
 * Пользовательские настройки колонок (порядок + видимость) с сохранением в
 * localStorage. Если `enabled` = false — отдаём дефолт и игнорируем сохранённое.
 */
export function useColumnSettings<T>(
  storageKey: string,
  columns: Column<T>[],
  enabled: boolean,
) {
  const [settings, setSettings] = useLocalStorageState<ColumnSettings>(
    storageKey,
    { order: [], hidden: [] },
  );

  const allKeys = useMemo(() => columns.map(column => column.key), [columns]);

  // Полный список в пользовательском порядке (новые колонки — в конец).
  const ordered = useMemo(() => {
    if (!enabled) return columns;
    const saved = settings.order.filter(key => allKeys.includes(key));
    const rest = allKeys.filter(key => !saved.includes(key));
    return [...saved, ...rest]
      .map(key => columns.find(column => column.key === key))
      .filter((column): column is Column<T> => Boolean(column));
  }, [enabled, columns, allKeys, settings.order]);

  const hiddenSet = useMemo(
    () => new Set(enabled ? settings.hidden : []),
    [enabled, settings.hidden],
  );

  const visibleColumns = useMemo(
    () => ordered.filter(column => !hiddenSet.has(column.key)),
    [ordered, hiddenSet],
  );

  const isCustomized =
    enabled && (settings.order.length > 0 || settings.hidden.length > 0);

  const toggle = (key: string) =>
    setSettings(prev => ({
      ...prev,
      hidden: prev.hidden.includes(key)
        ? prev.hidden.filter(k => k !== key)
        : [...prev.hidden, key],
    }));

  const reorder = (keys: string[]) =>
    setSettings(prev => ({ ...prev, order: keys }));

  const reset = () => setSettings({ order: [], hidden: [] });

  return {
    ordered,
    visibleColumns,
    hiddenSet,
    isCustomized,
    toggle,
    reorder,
    reset,
  };
}
