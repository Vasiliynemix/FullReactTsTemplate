import { useEffect, useState } from 'react';

/**
 * `useState`, который сохраняет своё значение в localStorage под ключом `key`.
 * Возвращается к `defaultValue`, когда хранилище пусто или недоступно.
 */
export function useLocalStorageState<T>(key: string, defaultValue: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored !== null ? (JSON.parse(stored) as T) : defaultValue;
    } catch {
      return defaultValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Игнорируем ошибки записи (например, приватный режим / превышение квоты).
    }
  }, [key, value]);

  return [value, setValue] as const;
}
