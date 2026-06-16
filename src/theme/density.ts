/**
 * Плотность интерфейса — отдельная настройка (перекрывает тему): меняет базовый
 * `spacing` (все паддинги/отступы) и базовый размер шрифта. Вариант «Как в теме»
 * ничего не перекрывает. Выбор сохраняется в localStorage.
 */
export interface DensityOption {
  id: 'theme' | 'small' | 'medium' | 'large';
  name: string;
  /** Базовая единица отступа (px). undefined — не перекрывать (как в теме). */
  spacing?: number;
  /** Базовый размер шрифта MUI (px). undefined — не перекрывать. */
  fontSize?: number;
}

export const densityOptions: DensityOption[] = [
  { id: 'theme', name: 'Как в теме' },
  { id: 'small', name: 'Компактно', spacing: 6, fontSize: 13 },
  { id: 'medium', name: 'Обычно', spacing: 8, fontSize: 14 },
  { id: 'large', name: 'Просторно', spacing: 10, fontSize: 15.5 },
];

export const DEFAULT_DENSITY_ID = 'small';

export function getDensity(id: string | null | undefined): DensityOption {
  return densityOptions.find(d => d.id === id) ?? densityOptions[0];
}
