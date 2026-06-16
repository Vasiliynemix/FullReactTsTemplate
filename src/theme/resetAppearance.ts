/**
 * Сброс всех настроек к значениям по умолчанию.
 *
 * Список ключей localStorage держим здесь одним местом, чтобы кнопка сброса в
 * настройках чистила всё разом: оформление (тема/режим/плотность/скругление/
 * шрифт/анимации/порядок тем) и навигацию (нижнее меню + порядок его пунктов).
 */
export const APPEARANCE_STORAGE_KEYS = [
  'theme:preset',
  'theme:preset-order',
  'theme:density',
  'theme:radius',
  'theme:font',
  'theme:animations',
  'mui-mode', // светлая/тёмная (useColorScheme из MUI)
  'nav:mobile-bottom', // нижнее меню вкл/выкл
  'nav:order', // порядок пунктов нижнего меню
] as const;

export function resetAppearance(): void {
  for (const key of APPEARANCE_STORAGE_KEYS) {
    localStorage.removeItem(key);
  }
  // Провайдеры читают localStorage только при инициализации — перезагружаем
  // страницу, чтобы применились дефолты (надёжнее синхронизации кучи контекстов).
  window.location.reload();
}
