/**
 * Форматирует сумму из минорных единиц (копейки) в рубли.
 * 123456 → «1 234,56 ₽».
 */
export function formatMoney(
  minorUnits: number,
  currency = 'RUB',
  locale = 'ru-RU',
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(minorUnits / 100);
}
