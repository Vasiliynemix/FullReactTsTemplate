/**
 * Скругление углов — отдельная настройка (перекрывает тему). Вариант «Как в теме»
 * ничего не перекрывает. Выбор сохраняется в localStorage.
 */
export interface RadiusOption {
  id: 'theme' | 'small' | 'medium' | 'large';
  name: string;
  /** borderRadius (px). undefined — не перекрывать (как в теме). */
  radius?: number;
}

export const radiusOptions: RadiusOption[] = [
  { id: 'theme', name: 'Как в теме' },
  { id: 'small', name: 'Малое', radius: 4 },
  { id: 'medium', name: 'Среднее', radius: 10 },
  { id: 'large', name: 'Большое', radius: 18 },
];

export const DEFAULT_RADIUS_ID = 'medium';

export function getRadius(id: string | null | undefined): RadiusOption {
  return radiusOptions.find(r => r.id === id) ?? radiusOptions[0];
}
